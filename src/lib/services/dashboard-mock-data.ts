import type { UserProfile, WorkplaceOverviewData, BusinessAlert } from "@/types/types";

export interface ScopeEmissionsMonth {
  month: string;
  scope1: number;
  scope2: number;
  scope3: number;
}

export interface WorkplaceAlert {
  id: string;
  message: string;
  severity: "low" | "medium" | "high";
}

export interface WorkplaceReportEntry {
  date: string;
  category: string;
  task: string;
  employeeName: string;
  co2SavedKg: number;
  points: number;
}

export interface GoalItem {
  id: string;
  title: string;
  category: "energy" | "water" | "waste" | "transport";
  periodLabel: string;
  target: number;
  progress: number;
}

export const MOCK_COMPANY_NAME = "EcoTech Solutions";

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
      water: { completed: 68, points: 3120 },
      energy: { completed: 104, points: 5480 },
      waste: { completed: 79, points: 4060 },
      transport: { completed: 61, points: 3240 },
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

export const workplaceOverviewMock = {
  totalCarbonFootprintTons: 28.4,
  renewableEnergyPercent: 61,
  energy: {
    totalKwh: 92300,
    renewablePercent: 61,
    fossilPercent: 39,
    efficiencyInitiatives: 8,
  },
  waste: {
    totalWasteTons: 74,
    recyclingRatePercent: 67,
    hazardousWasteTons: 5.8,
  },
  water: {
    consumedM3: 14800,
    recycledM3: 4200,
    stressedAreaImpact: "Moderate",
  },
  biodiversity: {
    landUseHectares: 31,
    ecosystemImpact: "Low to moderate",
  },
  overallEsgScore: 78,
  esgTrendPercent: 4.2,
  netZero: {
    currentTons: 28.4,
    targetTons: 120,
    targetYear: 2030,
  },
};

export const scopeEmissionsMock: ScopeEmissionsMonth[] = [
  { month: "Oct 25", scope1: 31, scope2: 21, scope3: 54 },
  { month: "Nov 25", scope1: 29, scope2: 22, scope3: 51 },
  { month: "Dec 25", scope1: 32, scope2: 24, scope3: 56 },
  { month: "Jan 26", scope1: 28, scope2: 20, scope3: 49 },
  { month: "Feb 26", scope1: 26, scope2: 19, scope3: 47 },
  { month: "Mar 26", scope1: 24, scope2: 18, scope3: 45 },
];

export const workplaceAlertsMock: WorkplaceAlert[] = [
  {
    id: "a1",
    message: "Scope 3 emissions data missing for Q3 supplier segment.",
    severity: "high",
  },
];

export const workplaceMockAlertsFull: BusinessAlert[] = [
  { id: "a1", severity: "high", type: "emissions", message: "Scope 3 emissions data missing for Q3 supplier segment.", status: "open", raisedAt: new Date("2026-04-28") },
];

export const workplaceMockOverviewFull: WorkplaceOverviewData = {
  ...workplaceOverviewMock,
  alerts: workplaceMockAlertsFull,
  scopeEmissions: scopeEmissionsMock,
  source: "mock",
};

export const workplaceReportEntriesMock: WorkplaceReportEntry[] = [
  {
    date: "2026-03-02",
    category: "energy",
    task: "LED retrofit in office wing A",
    employeeName: "Employee 021",
    co2SavedKg: 8.2,
    points: 48,
  },
  {
    date: "2026-03-04",
    category: "waste",
    task: "Plastic-free procurement checklist",
    employeeName: "Employee 107",
    co2SavedKg: 2.6,
    points: 27,
  },
  {
    date: "2026-03-09",
    category: "transport",
    task: "Carpool week participation",
    employeeName: "Employee 021",
    co2SavedKg: 1.8,
    points: 21,
  },
  {
    date: "2026-03-15",
    category: "water",
    task: "Restroom low-flow audit",
    employeeName: "Employee 044",
    co2SavedKg: 1.4,
    points: 20,
  },
  {
    date: "2026-03-19",
    category: "energy",
    task: "HVAC optimization update",
    employeeName: "Employee 087",
    co2SavedKg: 3.1,
    points: 34,
  },
];

export const workplaceReportEntriesMockFull: WorkplaceReportEntry[] = [
  { date: "2026-05-02", category: "energy", task: "Solar panel output verification", employeeName: "Sarah Chen", co2SavedKg: 4.3, points: 52 },
  { date: "2026-05-02", category: "transport", task: "EV fleet charging audit", employeeName: "Marcus Webb", co2SavedKg: 4.1, points: 38 },
  { date: "2026-05-05", category: "waste", task: "E-waste collection drive", employeeName: "Priya Nair", co2SavedKg: 2.8, points: 31 },
  { date: "2026-05-05", category: "water", task: "Rainwater harvesting check", employeeName: "David Okafor", co2SavedKg: 1.2, points: 22 },
  { date: "2026-05-07", category: "energy", task: "HVAC scheduling optimization", employeeName: "Elena Russo", co2SavedKg: 1.5, points: 44 },
  { date: "2026-05-07", category: "transport", task: "Cycle-to-work scheme signup", employeeName: "James Liu", co2SavedKg: 2.4, points: 26 },
  { date: "2026-05-09", category: "waste", task: "Compostable packaging rollout", employeeName: "Sarah Chen", co2SavedKg: 3.6, points: 35 },
  { date: "2026-05-09", category: "energy", task: "Standby power reduction audit", employeeName: "Marcus Webb", co2SavedKg: 4.9, points: 41 },
  { date: "2026-05-12", category: "water", task: "Greywater reuse pilot assessment", employeeName: "Priya Nair", co2SavedKg: 1.7, points: 25 },
  { date: "2026-05-12", category: "transport", task: "Remote-work day coordination", employeeName: "David Okafor", co2SavedKg: 5.2, points: 43 },
  { date: "2026-05-14", category: "energy", task: "LED sensor lighting installation", employeeName: "Elena Russo", co2SavedKg: 3.4, points: 58 },
  { date: "2026-05-14", category: "waste", task: "Single-use plastic ban audit", employeeName: "James Liu", co2SavedKg: 2.1, points: 29 },
  { date: "2026-05-16", category: "transport", task: "Public transit subsidy rollout", employeeName: "Sarah Chen", co2SavedKg: 6.8, points: 49 },
  { date: "2026-05-16", category: "water", task: "Irrigation timer calibration", employeeName: "Marcus Webb", co2SavedKg: 1.6, points: 19 },
  { date: "2026-05-19", category: "energy", task: "Peak-load demand response test", employeeName: "Priya Nair", co2SavedKg: 5.3, points: 45 },
  { date: "2026-05-19", category: "waste", task: "Supplier packaging audit", employeeName: "David Okafor", co2SavedKg: 3.9, points: 37 },
  { date: "2026-05-21", category: "transport", task: "Carpool matching program launch", employeeName: "Elena Russo", co2SavedKg: 7.1, points: 51 },
  { date: "2026-05-21", category: "energy", task: "Building envelope thermal check", employeeName: "James Liu", co2SavedKg: 4.7, points: 39 },
  { date: "2026-05-23", category: "water", task: "Cooling tower efficiency review", employeeName: "Sarah Chen", co2SavedKg: 3.2, points: 33 },
  { date: "2026-05-23", category: "waste", task: "Cardboard baling and recycling", employeeName: "Marcus Webb", co2SavedKg: 1.8, points: 21 },
  { date: "2026-05-26", category: "energy", task: "Rooftop solar cleaning session", employeeName: "Priya Nair", co2SavedKg: 2.2, points: 62 },
  { date: "2026-05-26", category: "transport", task: "Freight route carbon comparison", employeeName: "David Okafor", co2SavedKg: 4.6, points: 42 },
];

export const personalGoalsMock: GoalItem[] = [
  {
    id: "pg1",
    title: "Complete energy tasks",
    category: "energy",
    periodLabel: "This month",
    target: 15,
    progress: 8,
  },
  {
    id: "pg2",
    title: "Complete water tasks",
    category: "water",
    periodLabel: "This month",
    target: 12,
    progress: 6,
  },
  {
    id: "pg3",
    title: "Complete transport tasks",
    category: "transport",
    periodLabel: "Quarter",
    target: 20,
    progress: 9,
  },
];

export const workplaceGoalsMock: GoalItem[] = [
  {
    id: "wg1",
    title: "SDG 3: Good Health & Well-being",
    category: "water",
    periodLabel: "Q2",
    target: 100,
    progress: 62,
  },
  {
    id: "wg2",
    title: "SDG 11: Sustainable Cities",
    category: "transport",
    periodLabel: "Q2",
    target: 150,
    progress: 95,
  },
  {
    id: "wg3",
    title: "SDG 12: Responsible Consumption",
    category: "waste",
    periodLabel: "Q2",
    target: 80,
    progress: 43,
  },
  {
    id: "wg4",
    title: "SDG 13: Climate Action",
    category: "energy",
    periodLabel: "Q2",
    target: 120,
    progress: 71,
  },
];
