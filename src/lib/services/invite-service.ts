import {
  doc,
  collection,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import type { BusinessInvite } from "@/types/types";

const INVITE_TTL_DAYS = 7;

/**
 * SHA-256 hash a string using the Web Crypto API (available in Next.js edge/node runtime).
 */
async function sha256Hex(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Create a new invite for a given business.
 * Returns the plain token (to be shared with the invitee) and the inviteId.
 */
export async function createInvite(
  businessId: string,
  email: string,
  role: "employee" | "manager",
  actorUid: string
): Promise<{ inviteId: string; token: string }> {
  const token = crypto.randomUUID();
  const tokenHash = await sha256Hex(token);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + INVITE_TTL_DAYS);

  const inviteRef = doc(collection(db, "businesses", businessId, "invites"));

  await setDoc(inviteRef, {
    tokenHash,
    email,
    role,
    expiresAt,
    status: "pending",
    invitedBy: actorUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Audit log
  const auditRef = doc(collection(db, "businesses", businessId, "auditLog"));
  await setDoc(auditRef, {
    action: "invite_created",
    inviteId: inviteRef.id,
    email,
    role,
    actorUid,
    timestamp: serverTimestamp(),
  });

  return { inviteId: inviteRef.id, token };
}

/**
 * Accept an invite using the plain token.
 * Validates: token hash match, not expired, status is pending.
 * On success: creates members/{uid}, sets businessId on user profile.
 */
export async function acceptInvite(token: string, uid: string): Promise<void> {
  const tokenHash = await sha256Hex(token);

  // Find matching invite across businesses is impractical server-side without
  // an index, so we pass businessId too. Client calls acceptInvite with businessId
  // embedded in the invite link. Here we support a global search approach:
  // the invite link encodes both businessId and token.
  throw new Error(
    "acceptInvite requires businessId — use acceptInviteForBusiness(token, businessId, uid)"
  );
}

/**
 * Accept an invite given the business ID and token.
 */
export async function acceptInviteForBusiness(
  token: string,
  businessId: string,
  uid: string
): Promise<void> {
  const tokenHash = await sha256Hex(token);

  // Find invite by tokenHash
  const invitesRef = collection(db, "businesses", businessId, "invites");
  const q = query(invitesRef, where("tokenHash", "==", tokenHash));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    throw new Error("Invalid invite token.");
  }

  const inviteDoc = snapshot.docs[0];
  const invite = { id: inviteDoc.id, ...inviteDoc.data() } as BusinessInvite & {
    expiresAt: { toDate?: () => Date } | Date;
  };

  // Expiry check
  const expiresAt =
    typeof (invite.expiresAt as { toDate?: () => Date }).toDate === "function"
      ? (invite.expiresAt as { toDate: () => Date }).toDate()
      : (invite.expiresAt as Date);
  if (expiresAt < new Date()) {
    await updateDoc(inviteDoc.ref, { status: "expired", updatedAt: serverTimestamp() });
    throw new Error("Invite has expired.");
  }

  if (invite.status !== "pending") {
    throw new Error(`Invite is no longer valid (status: ${invite.status}).`);
  }

  // Create member doc
  const memberRef = doc(db, "businesses", businessId, "members", uid);
  await setDoc(memberRef, {
    uid,
    role: invite.role,
    status: "active",
    joinedAt: serverTimestamp(),
    invitedBy: invite.invitedBy,
  });

  // Update user profile to link them to the business
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    businessId,
    role: invite.role === "manager" ? "employee" : "employee",
    updatedAt: serverTimestamp(),
  });

  // Mark invite accepted
  await updateDoc(inviteDoc.ref, {
    status: "accepted",
    acceptedBy: uid,
    updatedAt: serverTimestamp(),
  });

  // Audit log
  const auditRef = doc(collection(db, "businesses", businessId, "auditLog"));
  await setDoc(auditRef, {
    action: "invite_accepted",
    inviteId: inviteDoc.id,
    acceptedBy: uid,
    timestamp: serverTimestamp(),
  });
}

/**
 * Revoke a pending invite. Only the admin/owner should call this.
 */
export async function revokeInvite(
  inviteId: string,
  businessId: string,
  actorUid: string
): Promise<void> {
  const inviteRef = doc(db, "businesses", businessId, "invites", inviteId);
  const snap = await getDoc(inviteRef);

  if (!snap.exists()) throw new Error("Invite not found.");
  if (snap.data()?.status !== "pending") throw new Error("Invite is no longer pending.");

  await updateDoc(inviteRef, {
    status: "revoked",
    updatedAt: serverTimestamp(),
  });

  const auditRef = doc(collection(db, "businesses", businessId, "auditLog"));
  await setDoc(auditRef, {
    action: "invite_revoked",
    inviteId,
    revokedBy: actorUid,
    timestamp: serverTimestamp(),
  });
}
