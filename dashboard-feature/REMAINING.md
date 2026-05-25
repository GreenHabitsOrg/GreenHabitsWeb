# Dashboard Feature — Remaining Work

Snapshot of what is **done** vs. **left** on the `dashboard-feature` branch, as
of 2026-05-24. Use this as the punch list to call the feature shippable.

For background and the original architecture, see
[`company-dashboard-plan.md`](./company-dashboard-plan.md). For the deferred
data-integrity item, see [`TODOS.md`](./TODOS.md).

> Terminology note: the plan doc says `companies/{cid}`; the implemented code
> uses `businesses/{bid}` with a `members` subcollection. Treat the two as
> synonymous when reading the plan.

---

## ✅ Already done on this branch

- Firestore infrastructure for the live admin dashboard
  (`validation_jobs` rules, composite index on `businessId + status + validatedAt`,
  shared `ValidationJob` types).
- Live admin dashboard at `/dashboard`:
  - `useBusinessAggregates` — `onSnapshot` on `businesses/{bid}.aggregateStats`.
  - `useValidationActivity` — last 10 validated jobs, live.
  - `BusinessDashboard` component with 4 KPI StatCards + animated activity feed,
    plus skeleton / empty / error / no-businessId states.
- Role-check bugs fixed in `sidebar.tsx` and `dashboard-service.ts`
  (both now go through `isAdminRole`).
- `/dashboard` no longer redirects admins to `/dashboard/workplace`
  (`/dashboard` is live data; `/dashboard/workplace` keeps the ESG detail view).
- Hook unit tests (`use-business-aggregates`, `use-validation-activity`) —
  8 tests, all green.

---

## 🟡 Remaining — required to ship

### 1. Ingestion pipeline (Cloud Function) — **blocker**

The dashboard currently reads `businesses/{bid}.aggregateStats` and
`validation_jobs` but nothing in this repo writes to them on validation.

- [ ] `aggregateOnValidation` Cloud Function triggered on
  `validation_jobs/{jobId}` status transition `!== 'validated'` → `'validated'`.
  Idempotent on jobId.
- [ ] Batched write that:
  - increments `businesses/{bid}.aggregateStats`
    (`totalCO2Saved`, `totalPointsEarned`, `totalHabitsCompleted`,
    `activeEmployees`, `co2PerEmployee`, `monthlyCostSavings`,
    `totalCostSavings`),
  - sets `validatedAt` on the job (already required by the dashboard query),
  - optionally maintains a per-period rollup if/when we add monthly aggregates.
- [ ] One-shot backfill callable
  (`backfillBusinessAggregates(businessId)`) that recomputes
  `aggregateStats` from existing validated jobs. Required to seed the
  metrics for businesses created before the trigger existed.
- [ ] Cross-check `validation_jobs` writes carry `businessId` (and
  `userDisplayName` if we want the feed to avoid a per-row join).

> Without this, `aggregateStats` stays frozen at whatever was last written
> manually — the KPIs will look "live" but never change.

### 2. `joinedAt` filter in aggregation — deferred, but **required before first paying pilot**

See [`TODOS.md`](./TODOS.md). The aggregation function must read
`businesses/{bid}/members/{userId}.joinedAt` and skip the increment when
`validatedAt < joinedAt`, so pre-employment habits don't pollute company
totals.

- [ ] Verify (and backfill) `joinedAt` on every doc in the
  `members` subcollection. `business-service.ts:117` only writes it to the
  legacy `employees` subcollection.
- [ ] Add the conditional skip inside `aggregateOnValidation`.
- [ ] Rules-unit test the gated case.

### 3. Validation-feed display name

`ValidationJob.userDisplayName` is optional. Today the UI falls back to the
string `"Employee"` when it's missing, which looks broken for real data.

- [ ] Cloud Function: denormalize `userDisplayName` onto the job at validation
  time (read once from `users/{uid}.displayName`).
- [ ] Or, accept the per-row join cost and look up `users/{uid}` in
  `useValidationActivity` — but note this is N reads per render and Firestore
  rules currently restrict `users/{uid}` reads to the owner, so the lookup
  would have to go via a server endpoint.

### 4. Live verification with the Firestore emulator

Per the original plan's verification step. Not yet executed.

- [ ] Seed a `businesses/{bid}` doc + 3 `validation_jobs` in the emulator,
  log in as a user with `role: 'admin'` and matching `businessId`, hit
  `/dashboard`, confirm StatCards populate and the feed shows the jobs.
- [ ] Manually edit a job in the emulator → confirm the dashboard reflects
  the change within ~2 seconds with no refresh.

### 5. Reconcile `/dashboard/workplace` ESG view

`/dashboard/workplace` still renders mock ESG data
(`workplaceOverviewMock`, `scopeEmissionsMock`, `workplaceAlertsMock`).
Now that `/dashboard` is the live KPI view, decide:

- [ ] Either wire `/dashboard/workplace` to real ESG metrics
  (`esgMetrics`, `resourceMetrics`, `targets`, `alerts` collections that
  `aggregation-service.ts` already reads server-side), or
- [ ] Label it clearly as "Sample ESG report" so admins don't confuse mocked
  data with their own, or
- [ ] Remove it from the sidebar until real data exists.

### 6. Jest config fix (DX)

Running `npm test` originally failed with
`Jest: 'ts-node' is required for the TypeScript configuration files`. We
installed `ts-node` locally and the suite now runs (19 suites, 106 tests
green), but the dependency was never committed to `package.json` before this
branch.

- [ ] Commit the `ts-node` dev-dependency bump (or rename `jest.config.ts`
  to `.js`) so CI and fresh clones don't hit the same error.

---

## 🟢 Remaining — nice-to-have (post-Paris)

These are in the original plan but **not blockers** for "live admin dashboard
works." Move them to the backlog.

- [ ] Custom-claim auth (`companyAdmin` / `companyId` on the ID token).
  Today the dashboard reads role + `businessId` from the Firestore user
  document via `useAuth`. That works because the security rules already
  enforce ownership/membership at the data layer; custom claims would let us
  gate routes purely on the token without the Firestore round-trip.
- [ ] Invitation flow for onboarding admins/employees end-to-end
  (`invite-service.ts` already exists — confirm the mobile + dashboard
  redemption flow is wired and tested).
- [ ] Monthly aggregates / period rollups
  (`aggregates/{YYYY-MM}` and `aggregates/all-time` per the plan) for the
  "vs last month" trend, monthly goal progress, and date-range filters.
- [ ] Daily activity rollup for a heatmap card
  (`businesses/{bid}/dailyActivity/{YYYY-MM-DD}`).
- [ ] CSV / PDF export of monthly aggregates (services exist —
  `csv-export.ts`, `pdf-export.ts` — but no admin UI hooks them up).
- [ ] Per-employee drill-down screen.
- [ ] Email-domain auto-attachment for company signup.

---

## Done criteria (from the original plan)

The feature ships when:

- [x] A logged-in admin sees live numbers on every dashboard card.
      *(Implemented — but the numbers only move once item #1 ships.)*
- [ ] A task completed on mobile updates the dashboard within 1–2 seconds
      with no refresh. **Blocked on item #1.**
- [x] A non-admin user cannot reach the admin dashboard.
      *(Sidebar + Firestore rules enforce this; double-check after item #4.)*
- [ ] A B2C (non-business) user's completions never appear in any business
      aggregate. **Blocked on item #1 — the function must early-return when
      `businessId` is null.**
- [ ] Historical `validation_jobs` are backfilled into `aggregateStats`.
      **Blocked on item #1 (the backfill callable).**
