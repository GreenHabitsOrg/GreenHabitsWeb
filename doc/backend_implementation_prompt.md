# Prompt: Implement Bulletproof Backend for GreenHabits Web Dashboard

You are implementing backend functionality for GreenHabits web dashboard in `GreenHabitsWeb`, with strict non-regression for mobile app in root `src`.

## Mission
Implement production-ready backend support for role-segmented web dashboard (`user`, `employee`, `business`) with secure authorization, data isolation, invite onboarding, and server-side PDF report generation.

## Hard Requirements
- Do NOT break or rename existing mobile collections/fields used by root mobile app.
- Preserve mobile auth behavior: `employee`/`business` are blocked from mobile usage flows.
- Implement additive schema changes only.
- All privileged operations must run on trusted backend (API route handlers or Cloud Functions).
- Firestore rules must enforce role + organization membership for all workplace data paths.
- Report identity masking default is ON for workplace/business exports.

## Functional Scope
1. Implement and wire backend endpoints:
   - `POST /api/workplace/invites`
   - `POST /api/workplace/invites/accept`
   - `GET /api/workplace/overview`
   - `GET /api/workplace/reports/summary`
   - `POST /api/reports/sustainability/pdf`
   - `POST /api/reports/esg/pdf`
2. Create backend service modules:
   - authorization service
   - invite service
   - aggregation service
   - PDF report service
3. Add Firestore model paths:
   - `businesses/{businessId}/members/{uid}`
   - `businesses/{businessId}/esgMetrics/{periodId}`
   - `businesses/{businessId}/resourceMetrics/{periodId}`
   - `businesses/{businessId}/targets/{targetId}`
   - `businesses/{businessId}/alerts/{alertId}`
   - `businesses/{businessId}/workplaceGoals/{goalId}`
   - `businesses/{businessId}/invites/{inviteId}`
4. Add/extend privacy preference field:
   - `users/{uid}/settings/privacy.workplaceAnonymity`
5. Update rules in `firestore.rules` to enforce:
   - same-business isolation
   - business admin write boundaries
   - employee read limits by membership
   - no client-side privileged writes for aggregate docs

## Security Requirements
- Validate Firebase ID token for every protected endpoint.
- Validate all payloads with zod; reject unknown fields.
- Add distributed rate limiting for invite + report endpoints.
- Invite flow must use hashed token storage and expiry checks.
- Add audit logs for sensitive actions (invite create/revoke/accept, report exports).
- Prevent privilege escalation by immutable owner/admin checks on updates.

## Privacy Requirements
- Business report export must default to `hideEmployeeIdentities=true`.
- If employee has anonymity enabled, identity must never be exposed in workplace report outputs.
- Return anonymized labels consistently across summary and export endpoints.

## Implementation Constraints
- Keep changes surgical and consistent with existing code style.
- Do not introduce breaking API changes to existing frontend routes not in scope.
- Do not remove old CSV utility unless replacement is fully wired and tested.
- Keep feature flags where rollout risk is non-trivial.

## Tests You Must Add
- Unit tests for authorization matrix, invite lifecycle, anonymization mapper, aggregation math.
- Integration tests for endpoint authz failures, cross-business isolation, and export behavior.
- Firestore rules tests using `@firebase/rules-unit-testing` for all new collections.
- Regression checks proving mobile `user` login and task completion still work.

## Deliverables
1. Code changes implementing all backend endpoints/services/rules.
2. Migration notes for new Firestore collections and indexes.
3. Test suite updates and passing test run output.
4. Short security review note listing controls implemented and residual risks.

## Acceptance Criteria
- Employee can access workplace data only for linked business.
- Business can access and export organization ESG reports with default anonymity enabled.
- User can export personal sustainability report.
- No cross-tenant data leakage in tests.
- Mobile app behavior unchanged for existing user flows.
