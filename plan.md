# Plan: Fully Static Mock Dashboard (No Backend)

## Context

The current dashboard authenticates with Firebase Auth, fetches Firestore data via client services,
and hits internal API routes (`/api/workplace/*`) for ESG metrics and reports. The goal is to
replace every backend call with hardcoded mock data so the dashboard runs with zero network
requests — no Firebase, no Firestore, no API routes. Layout, design, and component structure
stay unchanged. The dashboard defaults to business/workplace mode and shows "EcoTech Solutions"
data throughout.

Only **4 files** require changes. All other files (components, PDF service, API routes, types)
are untouched.

---

## Files to Modify

### 1. `src/lib/services/dashboard-mock-data.ts`
### 2. `src/lib/context/auth-context.tsx`
### 3. `src/app/dashboard/workplace/page.tsx`
### 4. `src/app/dashboard/workplace/reports/page.tsx`

---

## Step 1 — Expand `dashboard-mock-data.ts`

**File:** `src/lib/services/dashboard-mock-data.ts`

All existing exports are preserved unchanged (the test suite at `src/tests/dashboard-mock-data.test.ts`
must keep passing). Add these new exports:

### 1a. Add imports at top
```typescript
import type { UserProfile, WorkplaceOverviewData, BusinessAlert } from "@/types/types";
```

### 1b. Add company name constant
```typescript
export const MOCK_COMPANY_NAME = "EcoTech Solutions";
```

### 1c. Add mock Firebase user (cast as User in auth-context)
```typescript
export const mockFirebaseUser = {
  uid: "demo-business-001",
  email: "alex@ecotech-solutions.com",
  displayName: "Alex Morgan",
  emailVerified: true,
  isAnonymous: false,
  photoURL: null,
  providerData: [],
  metadata: {},
  tenantId: null,
  phoneNumber: null,
};
```

### 1d. Add mock user profile (satisfies full `UserProfile` interface)
```typescript
export const mockUserProfile: UserProfile = {
  uid: "demo-business-001",
  email: "alex@ecotech-solutions.com",
  displayName: "Alex Morgan",
  username: "alexmorgan",
  photoURL: null,
  phoneNumber: null,
  bio: null,
  role: "business",
  businessId: "biz-ecotech-001",
  stats: {
    totalPoints: 18420,
    availablePoints: 4200,
    level: 12,
    xp: 8350,
    currentStreak: 22,
    longestStreak: 47,
    lastActivityDate: new Date("2026-05-06"),
    completedHabits: 312,
    completedToday: 3,
    totalHabitsCreated: 8,
    treesPlanted: 14,
    carbonSaved: 1847.6,
    waterSaved: 29400,
    plasticAvoided: 87.3,
    categoryStats: {
      water:     { completed: 68,  points: 3120 },
      energy:    { completed: 104, points: 5480 },
      waste:     { completed: 79,  points: 4060 },
      transport: { completed: 61,  points: 3240 },
    },
  },
  achievements: [],
  rewardsRedeemed: [],
  totalRewardsRedeemed: 0,
  totalPointsSpent: 2100,
  settings: {
    notificationsEnabled: true,
    dailyReminder: true,
    reminderTime: "08:30",
    darkMode: true,
    language: "en",
    shareDataForImpact: true,
    workplaceAnonymity: false,
  },
  createdAt: new Date("2024-01-15"),
  updatedAt: new Date("2026-05-06"),
  lastLoginAt: new Date("2026-05-07"),
  isActive: true,
  isPremium: true,
  social: { friendsCount: 8, followersCount: 31, followingCount: 14, isPublicProfile: false },
};
```

### 1e. Update `scopeEmissionsMock` to use Oct 2025–Mar 2026 labels
Replace the existing month labels "Jan"–"Jun" with year-scoped labels so charts look realistic
for May 2026 context. (Test only checks for `month` property existence — safe to change values.)
```typescript
export const scopeEmissionsMock: ScopeEmissionsMonth[] = [
  { month: "Oct 25", scope1: 31, scope2: 21, scope3: 54 },
  { month: "Nov 25", scope1: 29, scope2: 22, scope3: 51 },
  { month: "Dec 25", scope1: 32, scope2: 24, scope3: 56 },
  { month: "Jan 26", scope1: 28, scope2: 20, scope3: 49 },
  { month: "Feb 26", scope1: 26, scope2: 19, scope3: 47 },
  { month: "Mar 26", scope1: 24, scope2: 18, scope3: 45 },
];
```

### 1f. Add full BusinessAlert array (separate from existing `workplaceAlertsMock`)
Keep `workplaceAlertsMock: WorkplaceAlert[]` unchanged. Add a new export typed as `BusinessAlert[]`
for use in `workplaceMockOverviewFull`:
```typescript
export const workplaceMockAlertsFull: BusinessAlert[] = [
  { id: "a1", severity: "high",   type: "emissions", message: "Scope 3 emissions data missing for Q3 supplier segment.", status: "open",         raisedAt: new Date("2026-04-28") },
  { id: "a2", severity: "medium", type: "safety",    message: "Injury rate increased by 2% vs previous quarter.",        status: "open",         raisedAt: new Date("2026-05-01") },
  { id: "a3", severity: "low",    type: "resource",  message: "Water recycling target is 5% behind plan.",               status: "acknowledged", raisedAt: new Date("2026-05-03") },
];
```

### 1g. Add complete `WorkplaceOverviewData` constant
This is the assembled version used directly by `workplace/page.tsx` and `workplace/reports/page.tsx`.
Mirrors what `aggregation-service.buildMockOverview()` returns.
```typescript
export const workplaceMockOverviewFull: WorkplaceOverviewData = {
  ...workplaceOverviewMock,
  alerts: workplaceMockAlertsFull,
  scopeEmissions: scopeEmissionsMock,
  source: "mock",
};
```

### 1h. Add 22 May 2026 report entries
These entries have the existing `WorkplaceReportEntry` shape. They use real employee names
(the reports page will anonymize them when `hideIdentities` is true).
```typescript
export const workplaceReportEntriesMockFull: WorkplaceReportEntry[] = [
  { date: "2026-05-02", category: "energy",    task: "Solar panel output verification",    employeeName: "Sarah Chen",     co2SavedKg: 74.3, points: 52 },
  { date: "2026-05-02", category: "transport", task: "EV fleet charging audit",             employeeName: "Marcus Webb",    co2SavedKg: 44.1, points: 38 },
  { date: "2026-05-05", category: "waste",     task: "E-waste collection drive",            employeeName: "Priya Nair",     co2SavedKg: 29.8, points: 31 },
  { date: "2026-05-05", category: "water",     task: "Rainwater harvesting check",          employeeName: "David Okafor",   co2SavedKg: 18.2, points: 22 },
  { date: "2026-05-07", category: "energy",    task: "HVAC scheduling optimization",        employeeName: "Elena Russo",    co2SavedKg: 61.5, points: 44 },
  { date: "2026-05-07", category: "transport", task: "Cycle-to-work scheme signup",         employeeName: "James Liu",      co2SavedKg: 22.4, points: 26 },
  { date: "2026-05-09", category: "waste",     task: "Compostable packaging rollout",       employeeName: "Sarah Chen",     co2SavedKg: 33.6, points: 35 },
  { date: "2026-05-09", category: "energy",    task: "Standby power reduction audit",       employeeName: "Marcus Webb",    co2SavedKg: 48.9, points: 41 },
  { date: "2026-05-12", category: "water",     task: "Greywater reuse pilot assessment",    employeeName: "Priya Nair",     co2SavedKg: 21.7, points: 25 },
  { date: "2026-05-12", category: "transport", task: "Remote-work day coordination",        employeeName: "David Okafor",   co2SavedKg: 55.2, points: 43 },
  { date: "2026-05-14", category: "energy",    task: "LED sensor lighting installation",    employeeName: "Elena Russo",    co2SavedKg: 83.4, points: 58 },
  { date: "2026-05-14", category: "waste",     task: "Single-use plastic ban audit",        employeeName: "James Liu",      co2SavedKg: 26.1, points: 29 },
  { date: "2026-05-16", category: "transport", task: "Public transit subsidy rollout",      employeeName: "Sarah Chen",     co2SavedKg: 67.8, points: 49 },
  { date: "2026-05-16", category: "water",     task: "Irrigation timer calibration",        employeeName: "Marcus Webb",    co2SavedKg: 14.6, points: 19 },
  { date: "2026-05-19", category: "energy",    task: "Peak-load demand response test",      employeeName: "Priya Nair",     co2SavedKg: 57.3, points: 45 },
  { date: "2026-05-19", category: "waste",     task: "Supplier packaging audit",            employeeName: "David Okafor",   co2SavedKg: 38.9, points: 37 },
  { date: "2026-05-21", category: "transport", task: "Carpool matching program launch",     employeeName: "Elena Russo",    co2SavedKg: 72.1, points: 51 },
  { date: "2026-05-21", category: "energy",    task: "Building envelope thermal check",     employeeName: "James Liu",      co2SavedKg: 44.7, points: 39 },
  { date: "2026-05-23", category: "water",     task: "Cooling tower efficiency review",     employeeName: "Sarah Chen",     co2SavedKg: 31.2, points: 33 },
  { date: "2026-05-23", category: "waste",     task: "Cardboard baling and recycling",      employeeName: "Marcus Webb",    co2SavedKg: 17.8, points: 21 },
  { date: "2026-05-26", category: "energy",    task: "Rooftop solar cleaning session",      employeeName: "Priya Nair",     co2SavedKg: 91.2, points: 62 },
  { date: "2026-05-26", category: "transport", task: "Freight route carbon comparison",     employeeName: "David Okafor",   co2SavedKg: 49.6, points: 42 },
];
```

### 1i. Expand `workplaceGoalsMock` with 3 more goals (total 6)
Append after existing wg3:
```typescript
  { id: "wg4", title: "Transport emissions reduction", category: "transport", periodLabel: "Q2",     target: 120, progress: 71  },
  { id: "wg5", title: "Biodiversity offset actions",   category: "waste",     periodLabel: "2026 FY", target: 200, progress: 88  },
  { id: "wg6", title: "Net-zero milestone tasks",      category: "energy",    periodLabel: "2026 FY", target: 300, progress: 142 },
```

---

## Step 2 — Mock `auth-context.tsx`

**File:** `src/lib/context/auth-context.tsx`

Remove the Firebase service calls from `AuthProvider`. Keep `AuthContext`, `AuthContextType`, and
`useAuth` identical (other files depend on them). The `AuthProvider` body becomes a simple static value.

**Remove imports:**
```typescript
import { onAuthChange } from "../services/auth-service";
import { userService } from "../services/user-client-service";
import { useEffect, useState } from "react";
```

**Add import:**
```typescript
import { mockFirebaseUser, mockUserProfile } from "../services/dashboard-mock-data";
```

Keep:
```typescript
import type { User } from "firebase/auth";   // kept for AuthContextType
import { createContext, useContext, ReactNode } from "react";
import type { UserProfile, UserRole } from "@/types/types";
```

**New AuthProvider:**
```typescript
export function AuthProvider({ children }: { children: ReactNode }) {
  const value: AuthContextType = {
    user: mockFirebaseUser as unknown as User,
    userProfile: mockUserProfile,
    loading: false,
    role: "business",
  };
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
```

**Effect:** `loading` is immediately `false` → no spinner. `user` is truthy → layout doesn't redirect
to `/login`. `role === "business"` → layout auto-redirects `/dashboard` → `/dashboard/workplace`.
`userProfile.businessId` is set → workplace pages show data instead of empty state.

---

## Step 3 — Replace `workplace/page.tsx` fetch

**File:** `src/app/dashboard/workplace/page.tsx`

**Remove imports:**
```typescript
import { useAuth } from "@/lib/context/auth-context";
import { db } from "@/lib/firebase";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { Loader2 } from "lucide-react";   // only if not used elsewhere in JSX
```

**Add imports:**
```typescript
import { workplaceMockOverviewFull } from "@/lib/services/dashboard-mock-data";
```

**Replace state/effect block** (lines 62–118) with:
```typescript
const [overview] = useState<WorkplaceOverviewData | null>(workplaceMockOverviewFull);
const [inviteUsername, setInviteUsername] = useState("");
const [inviteError, setInviteError] = useState("");
const [inviteSuccess, setInviteSuccess] = useState("");
```
(Remove `loading`, `inviteLoading` states and the entire `useEffect`/`load()` function.)

**Replace `handleSendInvite`** with demo-mode version:
```typescript
const handleSendInvite = () => {
  setInviteError("");
  setInviteSuccess("");
  if (!inviteUsername.trim()) {
    setInviteError("Enter a username to send an invite.");
    return;
  }
  setInviteSuccess("Demo mode: invites are disabled. Deploy the full app to enable this feature.");
};
```

**Update button** (remove `inviteLoading` reference):
```tsx
<Button onClick={handleSendInvite} disabled={!inviteUsername.trim()} className="sm:w-auto">
  Send Invite
</Button>
```

**Remove** the loading spinner early-return and the "No workplace linked" early-return. All
computed values (`scope3TrendData`, `totalScope`, `netZeroProgress`) and JSX stay as-is.

---

## Step 4 — Replace `workplace/reports/page.tsx` fetch

**File:** `src/app/dashboard/workplace/reports/page.tsx`

**Remove imports:**
```typescript
import { useAuth } from "@/lib/context/auth-context";
import { Loader2 } from "lucide-react";
```

**Add imports:**
```typescript
import { workplaceMockOverviewFull, workplaceReportEntriesMockFull, MOCK_COMPANY_NAME } from "@/lib/services/dashboard-mock-data";
```

**Extend `Preset` type:**
```typescript
type Preset = "this-month" | "last-month" | "year" | "lifetime" | "custom";
```

**Add "this-month" case to `getDateRange`** (before "last-month"):
```typescript
if (preset === "this-month") {
  const y = now.getFullYear(), m = now.getMonth();
  const last = new Date(y, m + 1, 0).getDate();
  const pad2 = (n: number) => String(n).padStart(2, "0");
  return { start: `${y}-${pad2(m + 1)}-01`, end: `${y}-${pad2(m + 1)}-${last}` };
}
```

**Replace component body — remove:**
- `const { user, userProfile } = useAuth()`
- `const businessId = ...`
- `const companyName = "Organization"`
- `const [overview, setOverview] = useState<WorkplaceOverviewData | null>(null)`
- `const [entries, setEntries] = useState<Array<...>>([])`
- `const [loading, setLoading] = useState(false)`
- `const fetchData = useCallback(...)` and its `useEffect`

**Add:**
```typescript
const companyName = MOCK_COMPANY_NAME;
const [overview] = useState<WorkplaceOverviewData | null>(workplaceMockOverviewFull);
const [preset, setPreset] = useState<Preset>("this-month");
```

**Replace `entries` memo** (replaces state + fetchData):
```typescript
const entries = useMemo(() => {
  const { start, end } = getDateRange(preset, customFrom, customTo);
  const nameToAnon = new Map<string, string>();
  let idx = 0;
  return workplaceReportEntriesMockFull
    .filter(e => e.date >= start && e.date <= end)
    .map(e => {
      if (!nameToAnon.has(e.employeeName)) {
        idx++;
        nameToAnon.set(e.employeeName, `Employee ${String(idx).padStart(3, "0")}`);
      }
      return {
        label: hideIdentities ? nameToAnon.get(e.employeeName)! : e.employeeName,
        co2SavedKg: e.co2SavedKg,
        habitsCompleted: 1,
        date: e.date,
        category: e.category,
        task: e.task,
        points: e.points,
      };
    });
}, [preset, customFrom, customTo, hideIdentities]);
```

Keep `summary` and `byEmployee` memos as-is (they read `entries`). Keep `handleDownload` as-is.

**Update `periodLabel` map:**
```typescript
const labels: Record<Preset, string> = {
  "this-month": "May 2026",
  "last-month": "Last Month",
  year: "Last Year",
  lifetime: "Lifetime",
  custom: `${start} to ${end}`,
};
```

**Update preset buttons in JSX** (5 buttons, grid `sm:grid-cols-3 lg:grid-cols-5`):
```tsx
{([
  ["this-month", "This Month"],
  ["last-month", "Last Month"],
  ["year",       "Last Year"],
  ["lifetime",   "Lifetime"],
  ["custom",     "Custom"],
] as [Preset, string][]).map(([v, l]) => (
  <Button key={v} variant={preset === v ? "default" : "outline"} className="justify-start" onClick={() => setPreset(v)}>{l}</Button>
))}
```

**Apply button** — remove `onClick={fetchData}` and `disabled={loading}`:
```tsx
<Button variant="outline" className="w-full sm:w-auto">Apply</Button>
```

**Remove Loader2 spinners** from KPI cards and employee table (loading is always false).

---

## Sequencing

1. `dashboard-mock-data.ts` — new exports defined first
2. `auth-context.tsx` — imports from mock-data
3. `workplace/page.tsx` — Firebase deps removed
4. `workplace/reports/page.tsx` — fetch logic removed

---

## Verification

- `/dashboard` auto-redirects to `/dashboard/workplace` (business role)
- Workplace overview: EcoTech Solutions data, "Demo data" badge, 3 alerts, scope 3 chart (Oct 25–Mar 26)
- Invite section: shows demo message on submit, no network calls
- Reports: "This Month" default, 22 May 2026 entries, identity toggle works, ESG PDF downloads
- Goals: 6 goals render
- DevTools Network: zero XHR/fetch on any dashboard page
