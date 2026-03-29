import { NextRequest } from "next/server";



/**
 * Verify a Firebase ID token using the Firebase REST tokeninfo endpoint.
 * Returns the UID on success, null on failure. No firebase-admin SDK required.
 */
export async function verifyFirebaseToken(req: NextRequest): Promise<string | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const idToken = authHeader.slice(7);
  if (!idToken || idToken.length < 100 || idToken.length > 4096) return null;

  try {
    const url = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${process.env.FIREBASE_API_KEY}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      users?: Array<{ localId: string; email: string }>;
    };

    const user = data.users?.[0];
    if (!user?.localId) return null;

    return user.localId;
  } catch {
    return null;
  }
}
