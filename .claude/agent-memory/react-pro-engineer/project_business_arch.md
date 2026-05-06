---
name: Business Account Architecture (businesses/{uid})
description: Firestore architecture for business accounts — no users doc, doc ID == Firebase Auth UID
type: project
---

Business accounts in GreenHabitsWeb use `businesses/{firebaseAuthUID}` as the canonical Firestore path.

**Why:** Eliminates redundant `users/{uid}` doc for business owners, simplifies lookups, removes `ownerId` field (doc ID IS the owner uid), and closes security rule gaps from client-side cross-user reads.

**How to apply:**
- Business owners have NO `users/{uid}` doc — do not create, query, or update one for them
- `businessId == ownerUID` always — wherever code needs a businessId for a business owner, use `user.uid` directly
- `UserProfile.businessId` is `undefined` for business owners (their uid IS the businessId)
- In client pages: resolve businessId as `userProfile?.businessId ?? (role === "business" ? userProfile?.uid : null)`
- `auth-context.tsx` synthesises a `UserProfile` shape from the `businesses/{uid}` doc for business owners (cast via `unknown as UserProfile`)
- `auth-service.ts syncUserProfile()` exits early if `businesses/{uid}` exists — no `users` sync for business accounts
- `auth-service.ts registerWithEmail()` skips `createUserProfile` when `role === "business"`
- `authorization-service.ts verifyBusinessAdmin()` uses direct ID comparison (`uid === businessId`) then confirms doc exists
- `business-service.ts getBusinessDashboardStats` and `updateAggregateStats` are deleted — use `/api/workplace/overview` API route instead
- `dashboard-service.ts` calls `/api/workplace/overview` for business metrics, mapping `WorkplaceOverviewData` to `DashboardMetrics`
- FCM device token writes are guarded with `role !== "business"` check (no `users` subcollection for business owners)
