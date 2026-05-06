/**
 * Firebase Admin SDK — server-only initializer.
 *
 * NEVER import this file from client components or pages.
 * It is safe to import from:
 *   - Next.js API routes (src/app/api/**)
 *   - Server Actions
 *   - Any file that runs only in a Node.js server context
 *
 * Environment variables required (set in .env.local / hosting secrets):
 *   FIREBASE_SERVICE_ACCOUNT_KEY  – JSON string of the service-account key file.
 *   FIREBASE_PROJECT_ID           – Firebase project ID (used as fallback if the
 *                                    service account key already encodes it).
 *
 * Alternatively, when deployed on Google Cloud (Cloud Run, GCF, etc.) the SDK
 * can pick up Application Default Credentials automatically — in that case
 * FIREBASE_SERVICE_ACCOUNT_KEY is not required.
 */

import "server-only";

import { initializeApp, getApps, cert, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

let _app: App | undefined;

function getAdminApp(): App {
  if (_app) return _app;

  // Guard against duplicate initialization (e.g. Next.js hot-reload in dev).
  if (getApps().length > 0) {
    _app = getApps()[0]!;
    return _app;
  }

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (serviceAccountKey) {
    try {
      const parsed = JSON.parse(serviceAccountKey);
      _app = initializeApp({ credential: cert(parsed) });
    } catch {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT_KEY is set but could not be parsed as JSON. " +
          "Make sure it contains the full service account key object."
      );
    }
  } else {
    // Fall back to Application Default Credentials (works on GCP, Cloud Run, etc.)
    _app = initializeApp();
  }

  return _app;
}

/**
 * Firebase Admin Auth instance.
 * Use this to verify ID tokens server-side: `adminAuth.verifyIdToken(token)`.
 */
export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

/**
 * Firebase Admin Firestore instance.
 * Use this for all server-side Firestore reads/writes.
 * Access is authoritative — security rules do NOT apply.
 */
export function getAdminDb(): Firestore {
  return getFirestore(getAdminApp());
}
