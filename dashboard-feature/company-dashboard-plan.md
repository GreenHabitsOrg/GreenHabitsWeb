# Company Admin Dashboard — Implementation Plan

## 0. Goal

Wire the existing (currently mocked) web dashboard to Firebase so that company admins see live, aggregated sustainability metrics for their employees. Employees stay on the mobile app and never see this dashboard. Normal (non-company) users are excluded entirely from dashboard data.

## 1. Current State

**Working:**
- Mobile app updates user documents in Firestore on task completion.
- Cloud Functions run validation jobs (motion + visual) and write `validating_jobs` documents.
- `validating_jobs` documents already carry `companyId` (confirmed: e.g. `"greenhabits"`).
- Mobile app reads stats from Firestore in real time.

**Not working:**
- Web dashboard is React UI with mocked data. Not connected to Firebase at all.
- No notion of "company" anywhere in the user collection yet.
- No role distinction between admin and employee.
- No security rules scoped for company data.

## 2. Target Architecture

```
[mobile app: task done]
        │
        ▼
[validating_jobs/{jobId}.status = "validated"]
        │
        ▼  (Cloud Function trigger)
[aggregation function]
   • read companyId, userId, metrics from job
   • if companyId is null → exit
   • write events, employee rollups, aggregates
        │
        ▼
[companies/{companyId}/{aggregates|employees|events}]
        │
        ▼  (onSnapshot)
[web dashboard cards update live]
```

**Read path:** Firebase SDK in the browser with `onSnapshot`. Real-time, no polling.
**Write path:** Cloud Function only. Dashboard never writes to aggregates.
**Auth:** Firebase Auth + custom claim `companyAdmin: true` and `companyId: "x"`.

## 3. Data Model

### 3.1 User document — add `company` sub-object

Additive change. Existing users get `company: null`. Existing fields untouched.

```ts
users/{userId} {
  // ...all existing fields stay the same...
  company: {
    companyId: string,        // e.g. "greenhabits"
    companyName: string,      // display only, denormalized for convenience
    employeeId: string,       // unique within the company, e.g. "EMP-0042"
    role: "admin" | "employee"
  } | null
}
```

### 3.2 Companies collection

```
companies/{companyId} {
  name: string,
  createdAt: timestamp,
  monthlyHabitTarget: number,   // for the "Monthly Goal" donut
  sdgFocus: string[]            // optional
}

companies/{companyId}/aggregates/{periodKey} {
  // periodKey examples: "2026-05" (monthly), "2026-W21" (weekly), "all-time"
  totalCo2SavedKg: number,
  totalPoints: number,
  totalTasksCompleted: number,
  activeEmployees: number,         // distinct employees with ≥1 task in period
  byCategory: {
    walking: number,
    cycling: number,
    recycling: number,
    // ...
  },
  updatedAt: timestamp
}

companies/{companyId}/employees/{userId} {
  // denormalized per-employee rollup
  displayName: string,
  employeeId: string,
  currentStreak: number,
  longestStreak: number,
  totalCo2SavedKg: number,
  totalPoints: number,
  tasksCompleted: number,
  lastActiveAt: timestamp
}

companies/{companyId}/events/{eventId} {
  // append-only — ESG audit trail
  userId: string,
  jobId: string,
  taskId: string,
  category: string,
  co2SavedKg: number,
  pointsEarned: number,
  validatedAt: timestamp
}

companies/{companyId}/dailyActivity/{YYYY-MM-DD} {
  // for the heatmap card
  date: string,
  tasksCompleted: number,
  co2SavedKg: number
}
```

## 4. Implementation Steps

### Phase 1 — Foundation (no auth changes yet)

- [ ] **Step 1.** Document the `company` sub-object shape in the codebase (types file or schema doc). No data migration yet.
- [ ] **Step 2.** Create `companies/greenhabits` manually in Firestore console with `name`, `monthlyHabitTarget: 30`, `createdAt: now`.
- [ ] **Step 3.** Manually patch your own test user to add the `company` sub-object with `role: "admin"`. Patch a second test user with `role: "employee"`. Both with `companyId: "greenhabits"`.
- [ ] **Step 4.** Verify in Firebase console that the existing `validating_jobs` for these users have `companyId: "greenhabits"`. If not, check the mobile-side code that creates the job and make sure it pulls from `user.company.companyId`.

### Phase 2 — Ingestion pipeline

- [ ] **Step 5.** Create a new Cloud Function `aggregateOnValidation`:
  - Trigger: `onDocumentUpdated('validating_jobs/{jobId}')`.
  - Condition: previous status ≠ `"validated"` AND new status === `"validated"`. This makes it idempotent — re-firing on later updates does nothing.
  - Read: `companyId`, `userId`, `taskId`, `category`, `co2SavedKg`, `pointsEarned`, `validatingAt` (or `finalizedAt`) from the job doc.
  - If `companyId` is null/missing → return early.

- [ ] **Step 6.** Inside the function, perform a single batched write:
  - Create `companies/{companyId}/events/{jobId}` (using jobId as eventId guarantees idempotency).
  - Merge-update `companies/{companyId}/employees/{userId}` with incremented totals and updated `lastActiveAt`.
  - Increment `companies/{companyId}/aggregates/{currentMonthKey}` counters with `FieldValue.increment(...)`.
  - Increment `companies/{companyId}/aggregates/all-time` counters too.
  - Increment `companies/{companyId}/dailyActivity/{YYYY-MM-DD}` for the heatmap.

- [ ] **Step 7.** Add a backfill HTTP function `backfillCompanyAggregates(companyId)` (admin-only, callable). It scans existing validated jobs and rebuilds aggregates from scratch. Useful for: initial seed of historical data, recovery if aggregates ever drift.

- [ ] **Step 8.** Deploy to dev, complete a test task on mobile, verify the aggregate documents appear and contain the right numbers.

### Phase 3 — Dashboard wiring

- [ ] **Step 9.** Add Firebase SDK to the dashboard project. Use the existing Firebase project (no new project needed). Add the web config to a `.env`.
- [ ] **Step 10.** Add Firebase Auth login screen to the dashboard (email/password to start). On login, fetch the user's ID token and check the custom claim `companyAdmin === true`. If not, redirect to a "no access" page.
- [ ] **Step 11.** Once authenticated, read `companyId` from the custom claim. Use it as the scope for all listeners.
- [ ] **Step 12.** Replace mocked card data with `onSnapshot` listeners (see card-to-doc map below).
- [ ] **Step 13.** Verify each card updates live when a task is completed on mobile.

#### Card → data source map

| Card | Source document | Field |
|---|---|---|
| CO₂ Saved | `companies/{cid}/aggregates/{currentMonthKey}` | `totalCo2SavedKg` |
| -X% vs last month | derived: current vs `aggregates/{previousMonthKey}` | computed in client |
| Current Streak | rephrase as "Longest active streak this month" — pull from `employees` collection, max of `currentStreak` | max query |
| Total Points | `companies/{cid}/aggregates/all-time` | `totalPoints` |
| Habits This Month | `companies/{cid}/aggregates/{currentMonthKey}` | `totalTasksCompleted` |
| Overall Progress (donut) | `totalTasksCompleted / (monthlyHabitTarget × activeEmployees)` | computed |
| Task Activity (heatmap) | `companies/{cid}/dailyActivity` last 90 days | range query |

### Phase 4 — Security & Rules

- [ ] **Step 14.** Write Firestore security rules:
  - `companies/{cid}/**` readable only if `request.auth.token.companyAdmin == true && request.auth.token.companyId == cid`.
  - `companies/**` not writable from client at all — only from Cloud Functions (admin SDK bypasses rules).
  - `users/{uid}` readable only by that user (existing rule, presumably).
  - `validating_jobs/{jobId}` readable only by the owning user (existing).

- [ ] **Step 15.** Add a Cloud Function `grantCompanyAdmin(userId, companyId)` (callable, requires existing admin or run manually via CLI for first admin). Sets custom claims:
  ```js
  await admin.auth().setCustomUserClaims(userId, {
    companyAdmin: true,
    companyId: companyId
  });
  ```
  Force user to re-login to pick up new claims.

- [ ] **Step 16.** Manually run `grantCompanyAdmin` for your test admin user, log into the dashboard, confirm you can read company data and a non-admin user cannot.

### Phase 5 — Onboarding (real companies + employees)

- [ ] **Step 17.** Add `companies/{cid}/invitations/{code}` collection. Fields: `code` (random 8 chars), `role: "admin" | "employee"`, `createdBy`, `createdAt`, `expiresAt`, `usedBy: userId | null`, `usedAt`.
- [ ] **Step 18.** Add a Cloud Function `redeemInvitation(code)`. Validates code, sets `user.company` sub-object accordingly, marks invitation as used. Atomically in a transaction.
- [ ] **Step 19.** Mobile app: add a "Got an invite code?" screen in onboarding (or in settings post-signup). Calls `redeemInvitation`. Refreshes user state on success.
- [ ] **Step 20.** Dashboard: add an admin screen to generate invitation codes (calls a Cloud Function `createInvitation(role)`). Display list of pending and consumed codes.

### Phase 6 — Polish (later)

- [ ] CSV / PDF export of monthly aggregates for ESG reports.
- [ ] Date range filters (last 7 days, last 30 days, custom range).
- [ ] Per-employee drill-down view with their own metrics.
- [ ] Email domain auto-attachment (v2 of onboarding).
- [ ] Multi-company support if one user could be in multiple (skip for now).

## 5. Open Decisions

1. **Personal vs admin dashboard.** Current dashboard UI is personal-style. Options:
   (a) Repurpose the same UI with company aggregates and adjusted labels.
   (b) Build a separate `/admin` route with admin-specific UI and keep the personal dashboard for normal users to view their own stats from the web too.
   (c) Same UI, toggleable mode by role.
   Recommendation: (a) for the first version — fastest path to a working demo.

2. **"Current Streak" card semantics at company level.** Doesn't translate directly. Suggestions: "Longest active streak this month" (most engaged employee) or "Average employee streak" or replace it entirely with "Active employees today."

3. **Monthly goal.** Currently shows "0 / 30 habits". For a company: `monthlyHabitTarget` per employee × active employees? Or one company-wide target? Probably configurable per company.

## 6. Files / Code Paths to Locate

Before starting Phase 2, find and read these in the codebase (your colleague's dashboard work + your own backend):

- Cloud Functions folder — note existing functions and naming conventions.
- Mobile app: code that creates a `validating_jobs` document. Confirm where `companyId` is read from.
- Dashboard repo: file(s) holding mocked data. These are your replacement targets in Phase 3.
- Existing Firestore security rules file (`firestore.rules`).
- Existing Firebase config / web SDK init in the dashboard (if any).

## 7. Done Criteria

The feature ships when:
- A logged-in company admin sees real, live numbers on every dashboard card.
- An employee completing a task on mobile causes those numbers to update within 1–2 seconds with no refresh.
- A non-admin user cannot reach the dashboard.
- A normal (non-company) user's task completions never appear in any company aggregate.
- The historical data already in `validating_jobs` has been backfilled into aggregates.
