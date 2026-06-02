# TODOs

Items deferred from active work. Captured here so they don't get lost.

---

## Post-Paris: implement `joinedAt` filter in Cloud Function aggregation

**What:** Update the validation_jobs Cloud Function so that when it
increments `businesses/{bid}.aggregateStats`, it first checks whether the
job's `validatedAt` is later than the employee's `joinedAt` for that
business. Only increment if true.

**Why:** Without this filter, a new employee's personal habit completions
from BEFORE they joined the company will inflate the company's first-month
aggregates. The first paying pilot company will spot this immediately
("why does my Q1 number include things from Q4 last year?") and lose
trust in the data.

**Pros:**
- Eliminates a class of "stale data attribution" bugs.
- Makes monthly aggregates auditable: "this number is the sum of habits
  validated by employees while they were on payroll."
- Required for any ESG report-grade output.

**Cons:**
- Adds one Firestore read per validation (the `businesses/{bid}/members/{userId}` doc).
- Cloud Function complexity grows from "update + increment" to
  "update + lookup + conditional increment."
- The `joinedAt` field needs to exist on every member doc — verify the
  members subcollection (not just the legacy employees subcollection)
  carries it. Backfill if needed.

**Context (for whoever picks this up):**
- Decision made on 2026-05-23 during /plan-eng-review for the dashboard-feature
  branch. We deferred this to keep the Paris competition demo build within
  the 50-hour solo budget. The demo seeds all employees with consistent
  dates, so the filter is invisible to judges.
- Sub-pattern: when the Cloud Function runs, do one extra
  `get(businesses/{bid}/members/{userId})`, read `joinedAt`, compare to
  `validatedAt`. If `validatedAt < joinedAt`, skip the aggregate update
  (the validation_jobs status update still happens; only the aggregate
  increment is gated).
- Estimate: ~3h of Cloud Function work + ~30min of writing the rules-unit
  test for the case.

**Depends on / blocked by:**
- `businesses/{bid}/members/{memberId}.joinedAt` must exist on every doc.
  Currently `business-service.ts:117` writes `joinedAt: serverTimestamp()`
  to the LEGACY `employees` subcollection. The `members` subcollection
  (which the firestore.rules reference) may or may not carry it. Verify
  and backfill if missing.
- Trigger condition: BEFORE first paying pilot signs. After Paris demo
  is shipped.
