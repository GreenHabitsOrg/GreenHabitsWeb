# Source Changes Report (`src/`, tests excluded)

This report explains all currently detected source-code changes under `src/`
(excluding test files), based on the working diff against `HEAD`.

## Scope

Included files:

1. `src/app/api/users/search/route.ts` (NEW)
2. `src/app/api/workplace/invites/route.ts`
3. `src/app/dashboard/page.tsx`
4. `src/app/dashboard/workplace/page.tsx`
5. `src/app/layout.tsx`
6. `src/lib/context/auth-context.tsx`
7. `src/lib/firebase-admin.ts`
8. `src/lib/firebase-messaging.ts` (NEW)
9. `src/lib/firebase.ts`
10. `src/lib/hooks/useTaskCompletions.ts` (NEW)
11. `src/lib/hooks/useValidationJobs.ts` (NEW)
12. `src/lib/services/aggregation-service.ts`
13. `src/lib/services/business-service.ts`
14. `src/lib/services/dashboard-mock-data.ts`
15. `src/lib/services/user-client-service.ts`
16. `src/lib/services/user-service.ts`

## 1) `src/app/api/users/search/route.ts` (NEW)

### What changed

- Added a new API route `/api/users/search` to search users by `displayName`.
- Uses the Firebase Admin SDK to bypass Firestore client rules.

### Why

- Security rules correctly prevent broad querying of the `users` collection from the client.
- The web app needed a secure way to find user UIDs without exposing PII (emails).

### How it works now

- Authenticated users send a GET request with their ID token.
- Admin SDK finds the user and returns only safe fields (`uid`, `displayName`, `businessId`).

## 2) `src/app/api/workplace/invites/route.ts`

### What changed

- Added support for a `targetUid` parameter.
- Falls back to `getAdminAuth().getUser(targetUid)` to look up a user's email if only the UID is provided.

### Why

- Because the new user search API intentionally hides emails, the dashboard UI only has the `targetUid`.
- The backend must resolve the email to send the invite via Firebase Auth.

### How it works now

- The API accepts either `email` or `targetUid`.
- If `targetUid` is sent, it securely looks up the account email using the Admin SDK.

## 3) `src/app/dashboard/page.tsx`

### What changed

- Switched from one-shot fetching to real-time React hooks (`useTaskCompletions`, `useValidationJobs`).
- Added an informational banner that shows when validation jobs are processing.

### Why

- Users need immediate feedback when tasks complete or when server-side AI validation is happening.

### How it works now

- Hooks maintain live Firestore subscriptions.
- The activity grid updates automatically as soon as mobile apps write new completions.

## 4) `src/app/dashboard/workplace/page.tsx`

### What changed

- Replaced direct client-side Firestore `getDocs(query(usersRef))` queries.
- Now calls the `/api/users/search` endpoint instead.

### Why

- Bypasses security rule rejections caused by locked-down client read rules.

### How it works now

- Input username is passed to the internal API route, returning a safe user payload for the invite flow.

## 5) `src/app/layout.tsx`

### What changed

- Removed the `window.__ENV__` script injection block in the `<head>`.

### Why

- Environment variables were moved to `NEXT_PUBLIC_` prefixes, removing the need for a custom runtime injection script.

## 6) `src/lib/context/auth-context.tsx`

### What changed

- Refactored `userProfile` to stream via `onSnapshot` instead of a one-time `getDoc`.
- Added a `profileError` state for resilience.
- Added automatic FCM device token registration on login via `getFCMToken()`.

### Why

- Changes to role or business membership now reflect instantly without reloading.
- Safely wires up push notifications without triggering premature permission prompts.

### How it works now

- Listens for auth state; if logged in, attaches a snapshot listener to the user document.

## 7) `src/lib/firebase-admin.ts`

### What changed

- Refactored from the old `firebase-admin` default export namespace (v10 API) to the modular `firebase-admin/app`, `auth`, `firestore` imports (v13+).

### Why

- Modernized to match package upgrades (`firebase-admin` v13.0.0).

## 8) `src/lib/firebase-messaging.ts` (NEW)

### What changed

- Extracted FCM logic into a safe client wrapper that checks `isSupported()`.

### Why

- Calling FCM methods directly in Next.js SSR causes server crashes because browser globals don't exist.

## 9) `src/lib/firebase.ts`

### What changed

- Switched to `NEXT_PUBLIC_` vars.
- Adopted `initializeServerApp` for the server environment.
- Configured IndexedDB offline caching using `initializeFirestore` and `persistentMultipleTabManager`.

### Why

- `initializeServerApp` prevents state contamination across SSR requests.
- Modern offline persistence approach for Firebase v11+.

## 10 & 11) `src/lib/hooks/useTaskCompletions.ts` & `useValidationJobs.ts` (NEW)

### What changed

- Encapsulated complex Firestore real-time queries into reusable React hooks.

### Why

- Prevents huge `useEffect` blocks in UI components.
- Handles edge cases like silent failures and re-subscribing safely.

## 12) `src/lib/services/dashboard-mock-data.ts`

### What changed

- Added an `isMockData: true` flag to the workplace overview mock.

### Why

- Allows the UI to render a "Demo data" warning badge when falling back to mock ESG data.

## 13 & 14) `src/lib/services/aggregation-service.ts` & `business-service.ts`

### What changed

- Replaced references to `businesses/{id}/employees` with `businesses/{id}/members`.
- Removed legacy fallback logic for fetching employees.

### Why

- Part of the schema migration to consolidate B2B users into the `members` subcollection.

## 15 & 16) `src/lib/services/user-client-service.ts` & `user-service.ts`

### What changed

- `getUserDashboardStats`: Optimized to read `co2SavedKg` and `pointsEarned` directly from the completion document.
- Only falls back to fetching the `tasks` catalog for legacy documents missing embedded fields.
- Client service uses chunked queries (`in` operator max 30) for legacy docs.
- `syncGoalProgress`: Post-filters progress by `goal.taskIds` in JS instead of solely relying on firestore queries.

### Why

- Drastically reduces Firestore read costs by eliminating the N+1 `tasks` read for modern completions.
- Circumvents Firestore limitations for complex queries on goal task constraints.

### How it works now

- Reads completions, checks for embedded metadata, and batches remaining legacy reads to fulfill the stats payload.
