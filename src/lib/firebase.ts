import {
  initializeApp,
  initializeServerApp,
  getApps,
  getApp,
} from "firebase/app";
import {
  getAuth,
  browserLocalPersistence,
  setPersistence,
} from "firebase/auth";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const isServer = typeof window === "undefined";

// Server: initializeServerApp prevents cross-request state contamination in SSR.
// Client: HMR-safe singleton via getApps() guard.
const app = isServer
  ? initializeServerApp(firebaseConfig, {})
  : getApps().length === 0
    ? initializeApp(firebaseConfig)
    : getApp();

export const auth = getAuth(app);
if (!isServer) {
  setPersistence(auth, browserLocalPersistence);
}

// persistentLocalCache uses IndexedDB — browser only. Server falls back to
// plain getFirestore (no persistence in Node.js environments).
export const db = isServer
  ? getFirestore(app)
  : initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });

export default app;
