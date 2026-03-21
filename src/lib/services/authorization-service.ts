import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

/**
 * Verify that a user is the owner or admin of a business.
 */
export async function verifyBusinessAdmin(
  uid: string,
  businessId: string
): Promise<boolean> {
  const bizRef = doc(db, "businesses", businessId);
  const snap = await getDoc(bizRef);
  if (!snap.exists()) return false;
  const data = snap.data();
  return data.ownerId === uid || data.adminId === uid;
}

/**
 * Verify that a user is a member of a business (via the members subcollection).
 */
export async function verifyBusinessMembership(
  uid: string,
  businessId: string
): Promise<boolean> {
  const memberRef = doc(db, "businesses", businessId, "members", uid);
  const snap = await getDoc(memberRef);
  return snap.exists() && snap.data()?.status === "active";
}

/**
 * Verify the user is either an admin OR an active member.
 */
export async function verifyBusinessAccess(
  uid: string,
  businessId: string
): Promise<boolean> {
  const [isAdmin, isMember] = await Promise.all([
    verifyBusinessAdmin(uid, businessId),
    verifyBusinessMembership(uid, businessId),
  ]);
  return isAdmin || isMember;
}
