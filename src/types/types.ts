// ═══════════════════════════════════════
// User Roles
// ═══════════════════════════════════════
// NOTE: 'business' only appears in the `businesses` collection (BusinessProfile).
// Business owners have no `users` doc; they are NOT in the `users` collection.
// Keeping 'business' here so existing UI code (sign-up, sidebar, dashboard) that
// checks role === "business" continues to compile without touching those files.
export type UserRole = 'user' | 'employee' | 'business';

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
// businesses/{firebaseAuthUID} — doc ID == Firebase Auth UID of the owner.
// There is NO corresponding users/{uid} doc for business accounts.
export interface BusinessProfile {
  uid: string;           // == Firebase Auth UID == Firestore doc ID
  companyName: string;
  companyEmail: string;
  displayName: string;   // owner's display name for profile purposes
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
// Workplace Overview (ESG Dashboard)
// ═══════════════════════════════════════
export interface WorkplaceOverviewData {
  isMockData?: boolean;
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
  taskIds?: string[];
  target: number;
  progress: number;
  periodLabel: string;
  periodStart: string;
  periodEnd: string;
  createdAt: Date;
  updatedAt: Date;
}
