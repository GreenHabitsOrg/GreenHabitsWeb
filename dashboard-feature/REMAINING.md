# Dashboard Feature — Remaining Work

Snapshot of what is **done** vs. **left** on the `dashboard-feature` branch, as
of 2026-05-24. Use this as the punch list to call the feature shippable.

For background and the original architecture, see
[`company-dashboard-plan.md`](./company-dashboard-plan.md). For the deferred
data-integrity item, see [`TODOS.md`](./TODOS.md).

> Terminology note: the plan docs describe a `businesses/{bid}` model, but as of
> 2026-05-26 the dashboard was **consolidated onto `companies/{companyId}`** —
> the canonical org key the validation pipeline already uses (`companyId` is on
> every `validation_jobs` doc; `businessId` was `null` everywhere and is being
> retired). When reading the plan, mentally substitute:
> `businesses/{bid}` → `companies/{companyId}`, `businessId` → `companyId`,
> `validatedAt` → `finalizedAt`. The reasoning is recorded in the project memory
> (`dashboard-canonical-collection`).

---

## ✅ Already done on this branch

- Firestore infrastructure for the live admin dashboard
  (`validation_jobs` rules, composite index on `businessId + status + validatedAt`,
  shared `ValidationJob` types).
- Live admin dashboard at `/dashboard`:
  - `useBusinessAggregates` — `onSnapshot` on `companies/{companyId}.aggregateStats`.
  - `useValidationActivity` — last 10 validated jobs, live
    (`where companyId == … && status == 'validated' orderBy finalizedAt desc`).
  - `BusinessDashboard` component with 4 KPI StatCards + animated activity feed,
    plus skeleton / empty / error / no-companyId states.
- Role-check bugs fixed in `sidebar.tsx` and `dashboard-service.ts`
  (both now go through `isAdminRole`).
- `/dashboard` no longer redirects admins to `/dashboard/workplace`
  (`/dashboard` is live data; `/dashboard/workplace` keeps the ESG detail view).
- **Consolidated the dashboard onto the `companies/` model (2026-05-26):**
  - `useBusinessAggregates` / `useValidationActivity` repointed from
    `businesses/{bid}`+`businessId` to `companies/{companyId}`+`companyId`,
    ordering the feed by `finalizedAt`. Job fields mapped to the real schema
    (`type` → category badge, `taskDescription` → label, `pointsEarned`
    defaults to 0 for jobs that omit it).
  - `UserProfile.companyId` + `ValidationJob` (`companyId`/`finalizedAt`) added
    to `src/types/types.ts`.
  - `firestore.rules`: new `isCompanyAdmin(companyId)` helper (admin/business
    role + matching `users/{uid}.companyId`), a `companies/{companyId}` admin-read
    block, and the `validation_jobs` read gate switched from `businessId` to
    `companyId`.
- Hook unit tests (`use-business-aggregates`, `use-validation-activity`) —
  9 tests, all green (added a null-`pointsEarned` case).

---

## 🟡 Remaining — required to ship

### 1. Ingestion pipeline — **blocker — lives in the OTHER repo (`firestore.py`)**

> ⚠️ This is the only remaining ship-blocker and it is **NOT in this repo.** It
> must be done in the mobile/Cloud-Functions codebase, in `firestore.py` — the
> Python file that already creates and finalizes `validation_jobs` docs via the
> Admin SDK. The dashboard read side (this repo) is complete and will display
> live data the moment this write lands.

**What's there today (`firestore.py`):**
- The finalize step (`finalize_visual_verdict` and the motion equivalent)
  flips `validation_jobs/{jobId}.status` → `'validated'` and writes
  `co2SavedKg` + `finalizedAt`.
- `firestore.py:111` already increments a per-user impact rollup under
  `companies/{companyId}/users/{…}` (snake_case: `co2_saved_kg_total`, `points`).
- `firestore.py:208` threads `companyId` through the validation flow.

**What to add (the increment the dashboard needs):** in that same finalize step,
right after the status flip and using the `companyId` already in hand, add a
**null-safe increment of the parent `companies/{companyId}.aggregateStats`**:

```python
from google.cloud import firestore
# inside the finalize step, after status -> "validated"
company_id = job.get("companyId")
if company_id:
    db.collection("companies").document(company_id).set({
        "aggregateStats": {
            "totalCO2Saved":        firestore.Increment(job.get("co2SavedKg", 0) or 0),
            "totalHabitsCompleted": firestore.Increment(1),
            "totalPointsEarned":    firestore.Increment(job.get("pointsEarned", 0) or 0),
        },
        "updatedAt": firestore.SERVER_TIMESTAMP,
    }, merge=True)
```

- [ ] Add the increment above to the finalize step in `firestore.py`. Use
  **camelCase** keys (`totalCO2Saved`, `totalHabitsCompleted`,
  `totalPointsEarned`) so they match what the dashboard reads — do NOT reuse the
  snake_case naming of the `companies/{cid}/users` rollups.
- [ ] Guard with `.get(..., 0) or 0` so jobs missing `pointsEarned` (visual jobs
  today) increment by 0 instead of erroring.
- [ ] Keep it idempotent: only run the increment on the `!= 'validated'` →
  `'validated'` transition (the existing finalize guard already covers this — do
  not re-increment on later updates to an already-validated job).
- [ ] Fix the visual-job creation path so visual jobs also carry `pointsEarned`
  and `finalizedAt` (today only motion jobs have the full set; visual jobs are
  excluded from the feed's `orderBy finalizedAt` until this lands).
- [ ] One-shot backfill (script or callable) that recomputes
  `companies/{companyId}.aggregateStats` from existing validated jobs, to seed
  history. Until then, seed `aggregateStats` by hand (see item below).

> Without this, `companies/{companyId}.aggregateStats` stays frozen at whatever
> was seeded manually — the KPIs render but never move on stage.

### 1b. Manual seed (Firebase console) — required for the demo

- [ ] On `companies/greenhabits`, add an `aggregateStats` map with the 7
  camelCase keys (copy the plausible numbers from `businesses/biz_verdant_2026`:
  `totalCO2Saved`, `totalPointsEarned`, `totalHabitsCompleted`,
  `activeEmployees`, `co2PerEmployee`, `monthlyCostSavings`, `totalCostSavings`)
  so the cards render non-zero before any live increment.
- [ ] On the demo admin's `users/{uid}` doc, set `role: "business"` (or `admin`)
  and add `companyId: "greenhabits"` — this is how the dashboard knows which
  company to read and how `firestore.rules` gates access.
- [ ] `activeEmployees` is left static for the demo (the CF only increments
  CO₂ / habits / points live — computing distinct active employees needs the
  `companies/{cid}/users` rollup fixed first; see TODOS).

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

- [ ] Seed a `companies/{companyId}` doc (with `aggregateStats`) + 3
  `validation_jobs` (carrying `companyId`, `status: 'validated'`, `finalizedAt`)
  in the emulator, log in as a user with `role: 'business'` and matching
  `companyId`, hit `/dashboard`, confirm StatCards populate and the feed shows
  the jobs.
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
- [ ] A B2C (non-business) user's completions never appear in any company
      aggregate. **Blocked on item #1 — the function must early-return when
      `companyId` is null.**
- [ ] Historical `validation_jobs` are backfilled into `aggregateStats`.
      **Blocked on item #1 (the backfill callable).**


## snipet to add to firestore.py
 # inside finalize_visual_verdict (and the motion finalize), AFTER status -> "validated"
  company_id = job.get("companyId")
  if company_id:
      db.collection("companies").document(company_id).set({
          "aggregateStats": {
              "totalCO2Saved":        firestore.Increment(job.get("co2SavedKg", 0) or 0),
              "totalHabitsCompleted": firestore.Increment(1),
              "totalPointsEarned":    firestore.Increment(job.get("pointsEarned", 0) or 0),
          },
          "updatedAt": firestore.SERVER_TIMESTAMP,
      }, merge=True)