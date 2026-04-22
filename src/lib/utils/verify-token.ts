import { NextRequest } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";

/**
 * Verify a Firebase ID token using the Firebase Admin SDK (server-side).
 *
 * Uses `admin.auth().verifyIdToken()` which:
 *   - Verifies the JWT signature against Firebase's public keys.
 *   - Checks token expiry, audience, and issuer.
 *   - Supports revocation checks via the Admin SDK.
 *
 * Returns the UID on success, null on any failure (missing header, invalid
 * token, expired token, revoked token, etc.).
 *
 * Never import this from client components — it depends on firebase-admin.
 */
export async function verifyFirebaseToken(req: NextRequest): Promise<string | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const idToken = authHeader.slice(7).trim();
  if (!idToken) return null;

  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken, /* checkRevoked */ true);
    return decoded.uid;
  } catch {
    return null;
  }
}
