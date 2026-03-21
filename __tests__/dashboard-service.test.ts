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

jest.mock('@/lib/services/user-service', () => ({
  userService: {
    getUserDashboardStats: jest.fn().mockResolvedValue({
      totalCO2: 50,
      totalPoints: 100,
      monthlySavings: 15,
      completions: []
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
      activeEmployees: 2,
      co2PerEmployee: 50,
      monthlyCostSavings: 30, // mapping monthlySavings directly or let test adjust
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

      expect(metrics.totalCO2Saved).toBe(50);
      expect(metrics.activeEmployees).toBeUndefined();
    });

    it('returns aggregated business metrics for role business', async () => {
      const metrics = await dashboardService.getOverviewMetrics('user1', 'business', 'biz123');
      
      expect(metrics.totalCO2Saved).toBe(100);
      expect(metrics.activeEmployees).toBe(2);
      expect(metrics.co2PerEmployee).toBe(50);
      expect(metrics.monthlySavings).toBe(30);
    });
  });
});
