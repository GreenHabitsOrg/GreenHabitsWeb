import { getAdminDb } from "@/lib/firebase-admin";

/**
 * Server-side authorization helpers using Firebase Admin Firestore.
 *
 * Admin Firestore bypasses security rules — these helpers are authoritative
 * and safe to use in API routes/server actions. Do NOT import this file
 * from client components.
 */

/**
 * Verify that a user is the owner or admin of a business.
 *
 * Under the new architecture, businesses/{uid} doc ID == owner's Firebase Auth UID.
 * A direct ID comparison is the primary check; reading the doc confirms it exists.
 */
export async function verifyBusinessAdmin(
  uid: string,
  businessId: string
): Promise<boolean> {
  if (uid === businessId) {
    const db = getAdminDb();
    const snap = await db.collection("businesses").doc(businessId).get();
    return snap.exists;
  }
  return false;
}

/**
 * Verify that a user is an active member of a business (via the members subcollection).
 */
export async function verifyBusinessMembership(
  uid: string,
  businessId: string
): Promise<boolean> {
  const db = getAdminDb();
  const snap = await db
    .collection("businesses")
    .doc(businessId)
    .collection("members")
    .doc(uid)
    .get();
  return snap.exists && snap.data()?.status === "active";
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
