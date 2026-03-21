// ═══════════════════════════════════════
// User Roles
// ═══════════════════════════════════════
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
export interface BusinessProfile {
  id: string;
  ownerId: string; // userId of the business admin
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
// Business Member (businesses/{businessId}/members/{uid})
// ═══════════════════════════════════════
export interface BusinessMember {
  uid: string;
  role: 'employee' | 'manager' | 'admin';
  status: 'active' | 'inactive';
  joinedAt: Date;
  invitedBy: string; // uid of the admin who sent the invite
}

// ═══════════════════════════════════════
// ESG Metrics (businesses/{businessId}/esgMetrics/{periodId})
// ═══════════════════════════════════════
export interface EsgMetrics {
  periodId: string; // e.g. "2026-Q1"
  scope1Tons: number;
  scope2Tons: number;
  scope3Tons: number;
  overallEsgScore: number;
  esgTrendPercent: number;
  sourceCompletenessFlags: Record<string, boolean>;
  updatedAt: Date;
}

// ═══════════════════════════════════════
// Resource Metrics (businesses/{businessId}/resourceMetrics/{periodId})
// ═══════════════════════════════════════
export interface ResourceMetrics {
  periodId: string;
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
  updatedAt: Date;
}

// ═══════════════════════════════════════
// Business Target (businesses/{businessId}/targets/{targetId})
// ═══════════════════════════════════════
export interface BusinessTarget {
  id: string;
  label: string;                  // e.g. "Net-Zero 2030"
  baselineTons: number;
  targetTons: number;
  targetYear: number;
  currentTons: number;            // updated each period
  updatedAt: Date;
}

// ═══════════════════════════════════════
// Business Alert (businesses/{businessId}/alerts/{alertId})
// ═══════════════════════════════════════
export interface BusinessAlert {
  id: string;
  severity: 'low' | 'medium' | 'high';
  type: string;
  message: string;
  status: 'open' | 'resolved';
  raisedAt: Date;
  resolvedAt?: Date;
}

// ═══════════════════════════════════════
// Workplace Goal (businesses/{businessId}/workplaceGoals/{goalId})
// ═══════════════════════════════════════
export interface WorkplaceGoal {
  id: string;
  title: string;
  category: 'energy' | 'water' | 'waste' | 'transport';
  periodLabel: string;            // e.g. "Q2 2026"
  periodStart: string;            // YYYY-MM-DD
  periodEnd: string;
  target: number;
  progress: number;
  createdBy: string;              // uid
  updatedAt: Date;
}

// ═══════════════════════════════════════
// Business Invite (businesses/{businessId}/invites/{inviteId})
// ═══════════════════════════════════════
export interface BusinessInvite {
  id: string;
  tokenHash: string;              // SHA-256 of the plain token
  email: string;
  role: 'employee' | 'manager';
  expiresAt: Date;
  status: 'pending' | 'accepted' | 'revoked' | 'expired';
  invitedBy: string;              // uid of admin
  acceptedBy?: string;            // uid of the user who accepted
  createdAt: Date;
  updatedAt: Date;
}

// ═══════════════════════════════════════
// User Goal (users/{uid}/goals/{goalId})
// ═══════════════════════════════════════
export interface UserGoal {
  id: string;
  title: string;
  category: 'energy' | 'water' | 'waste' | 'transport';
  periodLabel: string;
  periodStart: string;            // YYYY-MM-DD
  periodEnd: string;
  target: number;                 // number of tasks to complete
  progress: number;               // current completions
  createdAt: Date;
  updatedAt: Date;
}

// ═══════════════════════════════════════
// Workplace Overview (aggregated shape for pages)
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
  scopeEmissions: Array<{ month: string; scope1: number; scope2: number; scope3: number }>;
  source: 'firestore' | 'mock';
}
