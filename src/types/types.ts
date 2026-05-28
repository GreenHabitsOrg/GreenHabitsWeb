// ═══════════════════════════════════════
// User Roles
// ═══════════════════════════════════════
// 'user'     = B2C consumer (no business affiliation).
// 'employee' = worker linked to a business via users/{uid}.businessId.
// 'admin'    = the human who manages a business account.
// 'business' = legacy value for 'admin'. Read-only bridge during the rename.
//
// TODO(cleanup): drop 'business' from the union and simplify isAdminRole to
//   `role === 'admin'` once BOTH conditions hold:
//     1. scripts/migrate-role-business-to-admin.ts has been run in production
//        (no users/{uid} docs with role: 'business' remain).
//     2. The mobile app has shipped a release that writes/reads 'admin' (and
//        no longer branches on the literal 'business').
//   Final state: `'user' | 'employee' | 'admin'`.
export type UserRole = 'user' | 'employee' | 'admin' | 'business';

// Truthy for either the new 'admin' value or the legacy 'business' value.
// Always use this helper instead of comparing role strings directly, so the
// rename transition stays seamless. After the TODO above is resolved, this
// collapses to `role === 'admin'`.
export function isAdminRole(role: UserRole | null | undefined): boolean {
  return role === 'admin' || role === 'business';
}

// ═══════════════════════════════════════
// Category Stats
// ═══════════════════════════════════════
export interface CategoryStat {
  completed: number;
  points: number;
}

export interface CategoryStats {
  water: CategoryStat;
  energy: CategoryStat;
  waste: CategoryStat;
  transport: CategoryStat;
  [key: string]: CategoryStat;
}

// ═══════════════════════════════════════
// User Stats (matches mobile app structure)
// ═══════════════════════════════════════
export interface UserStats {
  totalPoints: number;
  availablePoints: number;
  level: number;
  xp: number;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: Date | null;
  completedHabits: number;
  completedToday: number;
  totalHabitsCreated: number;
  treesPlanted: number;
  carbonSaved: number;
  waterSaved: number;
  plasticAvoided: number;
  categoryStats: CategoryStats;
}

// ═══════════════════════════════════════
// User Settings
// ═══════════════════════════════════════
export interface UserSettings {
  notificationsEnabled: boolean;
  dailyReminder: boolean;
  reminderTime: string;
  darkMode: boolean;
  language: string;
  shareDataForImpact: boolean;
  workplaceAnonymity?: boolean;
}

// ═══════════════════════════════════════
// Social Info
// ═══════════════════════════════════════
export interface SocialInfo {
  friendsCount: number;
  followersCount: number;
  followingCount: number;
  isPublicProfile: boolean;
}

// ═══════════════════════════════════════
// Achievement
// ═══════════════════════════════════════
export interface Achievement {
  id: string;
  unlockedAt: Date;
  progress: number;
  notified: boolean;
}

// ═══════════════════════════════════════
// Redeemed Reward
// ═══════════════════════════════════════
export interface RedeemedReward {
  rewardId: string;
  title: string;
  pointsSpent: number;
  redeemedAt: Date;
  status: 'pending' | 'completed' | 'cancelled';
}

// ═══════════════════════════════════════
// User Profile (matching mobile app Firestore doc)
// ═══════════════════════════════════════
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  username?: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
  bio: string | null;
  role: UserRole;
  businessId?: string; // set for employees linked to a business
  companyId?: string;  // canonical org key (companies/{companyId}); scopes the admin dashboard
  stats: UserStats;
  achievements: Achievement[];
  rewardsRedeemed: RedeemedReward[];
  totalRewardsRedeemed: number;
  totalPointsSpent: number;
  settings: UserSettings;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt: Date;
  isActive: boolean;
  isPremium: boolean;
  social: SocialInfo;
}

// ═══════════════════════════════════════
// Business Profile
// ═══════════════════════════════════════
export interface BusinessProfile {
  id: string;
  ownerId: string; // userId of the business admin (creator)
  adminId?: string; // optional secondary admin; checked by firestore.rules and authorization-service
  companyName: string;
  companyEmail: string;
  industry: string;
  employeeCount: number;
  subscription: 'free' | 'starter' | 'professional' | 'enterprise';
  aggregateStats: BusinessAggregateStats;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface BusinessAggregateStats {
  totalCO2Saved: number;
  co2PerEmployee: number;
  totalCostSavings: number;
  monthlyCostSavings: number;
  totalPointsEarned: number;
  totalHabitsCompleted: number;
  activeEmployees: number;
}

// ═══════════════════════════════════════
// Dashboard Stats
// ═══════════════════════════════════════
export interface DashboardMetrics {
  totalCO2Saved: number;
  co2PerEmployee: number;
  monthlyCost: number;
  monthlySavings: number;
  totalHabitsCompleted: number;
  activeEmployees: number;
  co2Trend: number; // percentage change from previous period
  savingsTrend: number;
}

export interface EmployeeCO2Entry {
  employeeId: string;
  employeeName: string;
  co2Saved: number;
  habitsCompleted: number;
  streak: number;
}

export interface MonthlyTrend {
  month: string; // YYYY-MM
  co2Saved: number;
  costSavings: number;
  habitsCompleted: number;
}

// ═══════════════════════════════════════
// CSR/ESG Report Entry (for CSV export)
// ═══════════════════════════════════════
export interface CSRReportEntry {
  date: string;
  category: string;
  taskTitle: string;
  employeeName: string;
  co2SavedKg: number;
  pointsEarned: number;
  waterSavedLiters: number;
  plasticAvoidedKg: number;
}

// ═══════════════════════════════════════
// Task Completion (matches mobile app)
// ═══════════════════════════════════════
export interface TaskCompletion {
  id: string;
  taskId: string;
  date: string;
  completedAt: Date;
  title: string;
  category: string;
  points: number;
  co2: number;
  emoji?: string;
  description?: string;
}

// ═══════════════════════════════════════
// Validation Job (top-level `validation_jobs/{jobId}` collection)
// Written by the Cloud Function via Admin SDK only.
// Read by the mobile app (owner) and the admin dashboard (scoped by companyId).
// ═══════════════════════════════════════
export type ValidationJobStatus = 'queued' | 'validating' | 'validated' | 'rejected';

export interface ValidationJob {
  id: string;                       // document ID
  userId: string;                   // employee who submitted the task
  companyId: string | null;         // canonical join key; null for B2C jobs (excluded from the admin feed)
  status: ValidationJobStatus;
  category: string;                 // validation type ('visual' | 'walking' | ...) — used as the feed badge
  taskTitle?: string;               // friendly label for the feed (sourced from the job's taskDescription)
  co2SavedKg: number;
  pointsEarned: number;             // only present on motion jobs today; defaults to 0 until visual jobs carry it
  finalizedAt: Date | null;         // set when status becomes 'validated'/'rejected'; the feed orders by this
  createdAt: Date;
  userDisplayName?: string;         // optional; otherwise join from users/{userId}
}

// ═══════════════════════════════════════
// Workplace Overview (ESG Dashboard)
// ═══════════════════════════════════════
export interface WorkplaceOverviewData {
  totalCarbonFootprintTons: number;
  renewableEnergyPercent: number;
  overallEsgScore: number;
  esgTrendPercent: number;
  energy: {
    totalKwh: number;
    renewablePercent: number;
    fossilPercent: number;
    efficiencyInitiatives: number;
  };
  waste: {
    totalWasteTons: number;
    recyclingRatePercent: number;
    hazardousWasteTons: number;
  };
  water: {
    consumedM3: number;
    recycledM3: number;
    stressedAreaImpact: string;
  };
  biodiversity: {
    landUseHectares: number;
    ecosystemImpact: string;
  };
  netZero: {
    currentTons: number;
    targetTons: number;
    targetYear: number;
  };
  alerts: BusinessAlert[];
  scopeEmissions: Array<{
    month: string;
    scope1: number;
    scope2: number;
    scope3: number;
  }>;
  source: "firestore" | "mock";
}

// ═══════════════════════════════════════
// Business Alert
// ═══════════════════════════════════════
export interface BusinessAlert {
  id: string;
  severity: "low" | "medium" | "high";
  type: string;
  message: string;
  status: "open" | "acknowledged" | "resolved";
  raisedAt: Date;
}

// ═══════════════════════════════════════
// Business Invite
// ═══════════════════════════════════════
export interface BusinessInvite {
  id: string;
  tokenHash: string;
  email: string;
  role: "employee" | "manager";
  status: "pending" | "accepted" | "revoked" | "expired";
  invitedBy: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ═══════════════════════════════════════
// User Goal
// ═══════════════════════════════════════
export interface UserGoal {
  id: string;
  title: string;
  category?: string;
  target: number;
  progress: number;
  periodLabel: string;
  periodStart: string;
  periodEnd: string;
  createdAt: Date;
  updatedAt: Date;
}
