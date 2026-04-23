import { dashboardService } from '@/lib/services/dashboard-service';

jest.mock('firebase/firestore', () => {
  const actualFirestore = jest.requireActual('firebase/firestore');
  return {
    ...actualFirestore,
    getFirestore: jest.fn(() => ({})),
    doc: jest.fn((db, path, id) => `mock-doc-${path}-${id}`),
    getDoc: jest.fn(),
    collection: jest.fn(),
    query: jest.fn(),
    where: jest.fn(),
    getDocs: jest.fn(),
  };
});

jest.mock('@/lib/firebase', () => ({
  db: {},
}));

jest.mock('@/lib/services/user-client-service', () => ({
  userService: {
    getUserDashboardStats: jest.fn().mockResolvedValue({
      totalCO2: 50,
      totalPoints: 100,
      completions: [
        { taskId: 't1', date: '2026-03-01' },
        { taskId: 't2', date: '2026-03-02' },
      ]
    })
  }
}));

jest.mock('@/lib/services/business-service', () => ({
  businessService: {
    getBusinessEmployees: jest.fn().mockResolvedValue([
      { userId: 'emp1' },
      { userId: 'emp2' }
    ]) as jest.Mock,
    getBusinessDashboardStats: jest.fn().mockResolvedValue({
      totalCO2Saved: 100,
      co2PerEmployee: 50,
      totalCostSavings: 30,
      totalHabitsCompleted: 15,
      employeeBreakdown: [
        { userId: 'emp1', co2: 50, points: 100 },
        { userId: 'emp2', co2: 50, points: 100 },
      ],
    }) as jest.Mock,
  }
}));

describe('Dashboard Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getOverviewMetrics', () => {
    it('returns user metrics for role user', async () => {
      const metrics = await dashboardService.getOverviewMetrics('user1', 'user');

      // totalCO2Saved = Math.round(50 * 100) / 100 = 50
      expect(metrics.totalCO2Saved).toBe(50);
      // For non-business users, activeEmployees is 0
      expect(metrics.activeEmployees).toBe(0);
      // totalHabitsCompleted = completions.length = 2
      expect(metrics.totalHabitsCompleted).toBe(2);
      // monthlySavings = totalCO2 * 0.05 = 2.5
      expect(metrics.monthlySavings).toBe(2.5);
    });

    it('returns aggregated business metrics for role business', async () => {
      const metrics = await dashboardService.getOverviewMetrics('user1', 'business', 'biz123');
      
      expect(metrics.totalCO2Saved).toBe(100);
      // activeEmployees = employeeBreakdown.length = 2
      expect(metrics.activeEmployees).toBe(2);
      expect(metrics.co2PerEmployee).toBe(50);
      // monthlySavings = totalCostSavings = 30
      expect(metrics.monthlySavings).toBe(30);
    });
  });
});
