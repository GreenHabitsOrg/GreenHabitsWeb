import { getAdminDb } from "@/lib/firebase-admin";
import * as admin from "firebase-admin";
import type { BusinessInvite } from "@/types/types";

const { FieldValue } = admin.firestore;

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
  const db = getAdminDb();
  const token = crypto.randomUUID();
  const tokenHash = await sha256Hex(token);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + INVITE_TTL_DAYS);

  const inviteRef = db
    .collection("businesses")
    .doc(businessId)
    .collection("invites")
    .doc();

  await inviteRef.set({
    tokenHash,
    email,
    role,
    expiresAt,
    status: "pending",
    invitedBy: actorUid,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  // Audit log
  const auditRef = db
    .collection("businesses")
    .doc(businessId)
    .collection("auditLog")
    .doc();
  await auditRef.set({
    action: "invite_created",
    inviteId: inviteRef.id,
    email,
    role,
    actorUid,
    timestamp: FieldValue.serverTimestamp(),
  });

  return { inviteId: inviteRef.id, token };
}

/**
 * Accept an invite given the business ID and token.
 * Validates: token hash match, not expired, status is pending.
 * On success: creates members/{uid}, sets businessId on user profile.
 */
export async function acceptInviteForBusiness(
  token: string,
  businessId: string,
  uid: string
): Promise<void> {
  const db = getAdminDb();
  const tokenHash = await sha256Hex(token);

  // Find invite by tokenHash
  const invitesRef = db
    .collection("businesses")
    .doc(businessId)
    .collection("invites");
  const snapshot = await invitesRef.where("tokenHash", "==", tokenHash).get();

  if (snapshot.empty) {
    throw new Error("Invalid invite token.");
  }

  const inviteDoc = snapshot.docs[0];
  const invite = { id: inviteDoc.id, ...inviteDoc.data() } as BusinessInvite & {
    expiresAt: FirebaseFirestore.Timestamp | Date;
  };

  // Expiry check
  const expiresAt =
    invite.expiresAt instanceof Date
      ? invite.expiresAt
      : (invite.expiresAt as FirebaseFirestore.Timestamp).toDate();

  if (expiresAt < new Date()) {
    await inviteDoc.ref.update({ status: "expired", updatedAt: FieldValue.serverTimestamp() });
    throw new Error("Invite has expired.");
  }

  if (invite.status !== "pending") {
    throw new Error(`Invite is no longer valid (status: ${invite.status}).`);
  }

  // Create member doc
  const memberRef = db
    .collection("businesses")
    .doc(businessId)
    .collection("members")
    .doc(uid);
  await memberRef.set({
    uid,
    role: invite.role,
    status: "active",
    joinedAt: FieldValue.serverTimestamp(),
    invitedBy: invite.invitedBy,
  });

  // Update user profile to link them to the business
  const userRef = db.collection("users").doc(uid);
  await userRef.update({
    businessId,
    role: invite.role,
    updatedAt: FieldValue.serverTimestamp(),
  });

  // Mark invite accepted
  await inviteDoc.ref.update({
    status: "accepted",
    acceptedBy: uid,
    updatedAt: FieldValue.serverTimestamp(),
  });

  // Audit log
  const auditRef = db
    .collection("businesses")
    .doc(businessId)
    .collection("auditLog")
    .doc();
  await auditRef.set({
    action: "invite_accepted",
    inviteId: inviteDoc.id,
    acceptedBy: uid,
    timestamp: FieldValue.serverTimestamp(),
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
  const db = getAdminDb();
  const inviteRef = db
    .collection("businesses")
    .doc(businessId)
    .collection("invites")
    .doc(inviteId);
  const snap = await inviteRef.get();

  if (!snap.exists) throw new Error("Invite not found.");
  if (snap.data()?.status !== "pending") throw new Error("Invite is no longer pending.");

  await inviteRef.update({
    status: "revoked",
    updatedAt: FieldValue.serverTimestamp(),
  });

  const auditRef = db
    .collection("businesses")
    .doc(businessId)
    .collection("auditLog")
    .doc();
  await auditRef.set({
    action: "invite_revoked",
    inviteId,
    revokedBy: actorUid,
    timestamp: FieldValue.serverTimestamp(),
  });
}
