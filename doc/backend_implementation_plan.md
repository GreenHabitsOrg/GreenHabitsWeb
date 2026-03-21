# GreenHabits Backend Implementation Plan (Web Dashboard + Mobile Safety)

## 1) Goals
- Build production-grade backend support for role-segmented dashboard flows (`user`, `employee`, `business`).
- Enforce strict web/mobile boundary:
  - Mobile app (root `src`) remains fully functional for `user` accounts.
  - `employee` and `business` access workplace features only on web dashboard.
- Replace frontend mock ESG/workplace data with secure, validated, auditable backend data paths.

## 2) Non-Negotiable Constraints
- Additive schema changes only. No breaking field or path changes to existing mobile collections.
- No client-side privileged writes for business aggregation/report generation/role assignment.
- Enforce least privilege in Firestore rules and backend authorization checks.
- Idempotent backend operations for invites, aggregations, and report generation.
- Every role-sensitive operation must validate both Firebase Auth UID and role-membership relationship.

## 3) Current Baseline and Risks
- Existing mobile auth rejects `employee`/`business` login in mobile (`src/api/Auth/authService.js`) — keep behavior unchanged.
- Current Firestore rules allow broad business-admin reads and lack dedicated workplace/ESG subcollection guards.
- Web reports are currently client-generated PDF; production path should move to trusted server endpoint.
- In-memory rate limiting pattern already identified as weak in serverless deployments; use external store for sensitive endpoints.

## 4) Target Role/Access Matrix
- `user`
  - Read/write own profile and own `taskCompletions`.
  - Access personal report export endpoint only.
  - No access to business workplace collections.
- `employee`
  - Same personal access as `user`.
  - Read workplace dashboard data for linked `businessId`.
  - Write only employee-scoped workplace signals (if explicitly allowed).
  - Can set anonymity preference for workplace display/export.
- `business`
  - Full admin over own organization workspace collections.
  - Manage invites, goals, alerts, targets.
  - Access aggregated employee metrics and ESG report generation endpoints.

## 5) Data Model (Additive)
- `businesses/{businessId}`
  - Keep existing owner/admin fields.
- `businesses/{businessId}/members/{uid}`
  - `{ role: 'employee'|'manager'|'admin', status: 'active'|'inactive', joinedAt, invitedBy }`
- `businesses/{businessId}/esgMetrics/{periodId}`
  - Scope 1/2/3 totals, ESG score, trend metadata, source completeness flags.
- `businesses/{businessId}/resourceMetrics/{periodId}`
  - Energy, waste, water, biodiversity metric snapshots.
- `businesses/{businessId}/targets/{targetId}`
  - Net-zero and other targets with baseline, targetValue, targetYear, progress.
- `businesses/{businessId}/alerts/{alertId}`
  - Severity, type, message, status, raisedAt, resolvedAt.
- `businesses/{businessId}/workplaceGoals/{goalId}`
  - Goal category, period window, target, progress, ownership.
- `businesses/{businessId}/invites/{inviteId}`
  - Invite token hash, email, role, expiresAt, status, acceptedBy.
- `users/{uid}/settings/privacy`
  - `workplaceAnonymity: boolean`

## 6) Backend Components
### 6.1 API Surface (Next.js route handlers or Cloud Functions)
- `POST /api/workplace/invites`
  - Business-only: create invite, issue signed token, write invite document.
- `POST /api/workplace/invites/accept`
  - Employee onboarding: validate token, attach member doc, set `businessId`, mark invite accepted.
- `GET /api/workplace/overview?businessId&period`
  - Employee/business read endpoint with server-side membership validation.
- `GET /api/workplace/reports/summary?businessId&period`
  - Returns aggregated task metrics + ESG snapshot.
- `POST /api/reports/sustainability/pdf`
  - User personal sustainability PDF export.
- `POST /api/reports/esg/pdf`
  - Business ESG PDF export with identity masking default `true`.

### 6.2 Trusted Services
- `authorizationService`
  - Verifies role + organization membership.
- `aggregationService`
  - Period rollups from task completion and ESG collections.
- `reportService`
  - Structured PDF composition and deterministic formatting.
- `inviteService`
  - Token generation, hashing, expiry enforcement, replay protection.

## 7) Firestore Rules Hardening
- Add helper functions:
  - `isOwnerOrAdmin(businessId)`
  - `isBusinessMember(businessId)`
  - `isEmployeeOfBusiness(businessId)`
- Restrict each new subcollection by role + membership.
- Block direct client writes for aggregate documents if computed server-side.
- Keep existing `users/{uid}/taskCompletions` rules mobile-compatible.
- Add validation of immutable fields (ownerId/adminId) on update.

## 8) Privacy and Anonymity Rules
- Default workplace report export to hide identities.
- If `workplaceAnonymity=true`, identity must never be exposed in workplace leaderboard/report payloads.
- Store both canonical UID and derived display label server-side; return anonymized label by policy.
- Log export requests with actor UID, businessId, period, anonymity mode.

## 9) Security Controls
- Verify Firebase ID token in every protected endpoint.
- Enforce input schemas (zod) and reject unknown fields.
- Add distributed rate limiting (Redis/Upstash) to invite and report endpoints.
- Use short-lived signed tokens for invite accept flow; store only token hash.
- Add audit trail collection for sensitive admin actions.
- Ensure CSP production profile removes `unsafe-eval` where feasible.

## 10) Migration & Rollout Strategy
- Phase A: Introduce new collections + read-only endpoints (no UI dependency).
- Phase B: Enable business invite flow behind feature flag.
- Phase C: Switch web dashboard data reads from mock to API/Firestore live.
- Phase D: Switch PDF exports to server endpoint and disable client-only generator path.
- Phase E: Tighten Firestore rules after production verification.

## 11) Test Strategy (Must Pass)
- Unit tests:
  - role authorization matrix
  - invite token lifecycle
  - anonymization mapper
  - aggregation math
- Integration tests:
  - endpoint auth failures (401/403)
  - cross-business data isolation
  - report export output metadata
- Rules tests (`@firebase/rules-unit-testing`):
  - user cannot read other user completions
  - employee cannot access non-member business
  - business can manage only own organization docs
- Regression tests:
  - mobile login and task completion still function unchanged.

## 12) Definition of Done
- All backend endpoints implemented with schema validation and authorization.
- Firestore rules updated and tested for all new paths.
- Web dashboard reads real data for workplace/ESG views.
- PDF endpoints generate user and business reports with anonymity policy.
- No regression in mobile `user` flows.
- Security checklist items tracked to closure with evidence.
