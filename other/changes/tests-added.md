# Tests Added Report (`src/tests/`)

This report summarizes the new testing suites added to the web repository. The testing strategy relies heavily on mocking Firebase internals to isolate business logic.

## Scope

Included files:
1. `src/tests/auth-context.test.tsx`
2. `src/tests/useValidationJobs.test.ts`
3. `src/tests/user-goal-service.test.ts`
4. `src/tests/user-service.test.ts`
5. `src/tests/users-search-api.test.ts`

---

## 1) `auth-context.test.tsx`
- **Focus**: Push notification (FCM) token registration.
- **What it tests**:
  - Verifies that `getFCMToken` is NEVER called if `Notification.permission` is not strictly `"granted"`. This prevents unwanted browser permission prompts.
  - Ensures that when a user logs in and grants permission, the token is fetched and stored in Firestore via `setDoc`.
  - Confirms re-registration works when switching users.
- **Mocks**: Bypasses `firebase/messaging` and `firebase/firestore` entirely to simulate browser notification state.

## 2) `useValidationJobs.test.ts`
- **Focus**: The real-time validation hook used for the dashboard banner.
- **What it tests**:
  - Validates the immediate safe-empty state when `uid` is null/undefined.
  - Confirms `hasActiveJobs` maps correctly to the presence of "pending" or "processing" snapshot documents.
  - Tests the cleanup phase to ensure `unsubscribe` is fired when the component unmounts or the `uid` changes, preventing memory leaks.
- **Mocks**: React Testing Library's `renderHook` and `firebase/firestore` `onSnapshot`.

## 3) `user-goal-service.test.ts`
- **Focus**: `syncGoalProgress` backend method.
- **What it tests**:
  - Verifies that progress is calculated via `snap.size` for general goals.
  - Validates the custom post-filter logic that restricts counting to specific `taskIds` if the goal definition requires it.
  - Tests that the `update` call pushes the correct new count to Firestore.

## 4) `user-service.test.ts`
- **Focus**: The `getUserDashboardStats` aggregation logic.
- **What it tests**:
  - **Modern Schema**: Proves that if documents contain embedded `co2SavedKg`/`pointsEarned`, no secondary `getAll` calls are made to the task catalog.
  - **Legacy Fallback**: Simulates older completions without embedded fields, proving they successfully trigger the `getAll` lookup to calculate totals.
  - **Mixed Batches**: Tests a combined payload where modern and legacy documents arrive together, ensuring only the legacy docs cost an extra catalog read.

## 5) `users-search-api.test.ts`
- **Focus**: Secure B2B user lookup.
- **What it tests**:
  - Confirms the endpoint requires an authenticated Bearer token.
  - Checks parameter validation (rejects empty queries).
  - Verifies that the endpoint returns `uid`, `displayName`, and `businessId`, but strictly omits sensitive fields like `email`.
