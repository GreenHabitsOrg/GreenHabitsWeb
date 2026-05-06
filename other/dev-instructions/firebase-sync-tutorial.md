# Firebase Sync & State Persistence Tutorial

This guide explains how Firebase is structured in the web dashboard following the synchronization and state persistence overhaul.

## 1. Dual Initialization (Client vs. Server)

Next.js App Router executes code both in the browser and on the server. If Firebase is not handled carefully, server-side data can bleed between requests (e.g., User A sees User B's profile).

We now use two different initialization strategies in `src/lib/firebase.ts`:

### Server-Side Initialization
```typescript
const app = initializeServerApp(firebaseConfig, {});
```
- **Why**: `initializeServerApp` creates an isolated Firebase instance tailored to the current request. It does not persist auth state globally across the Node process, preventing state contamination.

### Client-Side Initialization
```typescript
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
```
- **Why**: In the browser, we *want* state to persist, and we use a singleton approach (`getApps()`) so that Next.js Hot Module Replacement (HMR) doesn't crash during local development.

## 2. Offline Persistence (IndexedDB)

The web dashboard now attempts to cache data locally using Firestore's persistence engine.

```typescript
export const db = isServer
  ? getFirestore(app)
  : initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
```

- **What it does**: Allows the dashboard to instantly load cached stats while it fetches updates in the background. The `persistentMultipleTabManager` ensures multiple open dashboard tabs don't fight for the IndexedDB lock.

## 3. Real-Time Hooks

Never use one-shot `getDocs` calls for rapidly changing data (like task completions or validation jobs). Always use the new custom hooks:

- **`useTaskCompletions(uid, startDate, endDate)`**: Automatically streams changes when the user completes a task on the mobile app.
- **`useValidationJobs(uid)`**: Instantly alerts the web UI when the Python server picks up a new motion/image validation job.

These hooks automatically handle unmounting and re-subscribing if the `uid` changes, preventing memory leaks.

## 4. Secure Search vs. Broad Queries

Firestore rules block client queries like `where("businessId", "==", myId)` against the `users` collection because we cannot guarantee the client won't download private emails.

**Old, broken way:**
```typescript
const snap = await getDocs(query(collection(db, "users"), where("displayName", "==", name))); // FAILS (Permission Denied)
```

**New, secure way:**
Use the `/api/users/search` endpoint. It leverages the Firebase Admin SDK to bypass rules and return a clean, scrubbed payload containing only the safe `uid` and `displayName`.
