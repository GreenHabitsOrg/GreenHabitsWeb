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

export const workplaceOverviewMock = {
  isMockData: true,
  totalCarbonFootprintTons: 286.4,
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
    currentTons: 286.4,
    targetTons: 120,
    targetYear: 2030,
  },
};

export const scopeEmissionsMock: ScopeEmissionsMonth[] = [
  { month: "Jan", scope1: 30, scope2: 20, scope3: 52 },
  { month: "Feb", scope1: 28, scope2: 22, scope3: 49 },
  { month: "Mar", scope1: 27, scope2: 21, scope3: 47 },
  { month: "Apr", scope1: 25, scope2: 20, scope3: 46 },
  { month: "May", scope1: 24, scope2: 19, scope3: 45 },
  { month: "Jun", scope1: 23, scope2: 18, scope3: 43 },
];

export const workplaceAlertsMock: WorkplaceAlert[] = [
  {
    id: "a1",
    message: "Scope 3 emissions data missing for Q3 supplier segment.",
    severity: "high",
  },
  {
    id: "a2",
    message: "Injury rate increased by 2% vs previous quarter.",
    severity: "medium",
  },
  {
    id: "a3",
    message: "Water recycling target is 5% behind plan.",
    severity: "low",
  },
];

export const workplaceReportEntriesMock: WorkplaceReportEntry[] = [
  {
    date: "2026-03-02",
    category: "energy",
    task: "LED retrofit in office wing A",
    employeeName: "Employee 021",
    co2SavedKg: 68.2,
    points: 48,
  },
  {
    date: "2026-03-04",
    category: "waste",
    task: "Plastic-free procurement checklist",
    employeeName: "Employee 107",
    co2SavedKg: 22.6,
    points: 27,
  },
  {
    date: "2026-03-09",
    category: "transport",
    task: "Carpool week participation",
    employeeName: "Employee 021",
    co2SavedKg: 19.8,
    points: 21,
  },
  {
    date: "2026-03-15",
    category: "water",
    task: "Restroom low-flow audit",
    employeeName: "Employee 044",
    co2SavedKg: 16.4,
    points: 20,
  },
  {
    date: "2026-03-19",
    category: "energy",
    task: "HVAC optimization update",
    employeeName: "Employee 087",
    co2SavedKg: 33.1,
    points: 34,
  },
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
    title: "Reduce scope 2 energy impact",
    category: "energy",
    periodLabel: "Q2",
    target: 100,
    progress: 62,
  },
  {
    id: "wg2",
    title: "Increase recycling actions",
    category: "waste",
    periodLabel: "Q2",
    target: 150,
    progress: 95,
  },
  {
    id: "wg3",
    title: "Water efficiency completions",
    category: "water",
    periodLabel: "Q2",
    target: 80,
    progress: 43,
  },
];
