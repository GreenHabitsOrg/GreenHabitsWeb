import {
  workplaceOverviewMock,
  scopeEmissionsMock,
  workplaceAlertsMock,
  workplaceReportEntriesMock,
  personalGoalsMock,
  workplaceGoalsMock,
} from '@/lib/services/dashboard-mock-data';

describe('dashboard-mock-data', () => {
  describe('workplaceOverviewMock', () => {
    it('has all required numeric fields', () => {
      expect(typeof workplaceOverviewMock.totalCarbonFootprintTons).toBe('number');
      expect(typeof workplaceOverviewMock.renewableEnergyPercent).toBe('number');
      expect(typeof workplaceOverviewMock.overallEsgScore).toBe('number');
      expect(typeof workplaceOverviewMock.esgTrendPercent).toBe('number');
    });

    it('has valid energy breakdown', () => {
      const { energy } = workplaceOverviewMock;
      expect(energy.renewablePercent + energy.fossilPercent).toBe(100);
      expect(energy.totalKwh).toBeGreaterThan(0);
    });

    it('has valid net-zero target', () => {
      const { netZero } = workplaceOverviewMock;
      expect(netZero.targetYear).toBeGreaterThanOrEqual(2025);
      expect(netZero.targetTons).toBeLessThan(netZero.currentTons);
    });

    it('has ESG score in valid range', () => {
      expect(workplaceOverviewMock.overallEsgScore).toBeGreaterThanOrEqual(0);
      expect(workplaceOverviewMock.overallEsgScore).toBeLessThanOrEqual(100);
    });
  });

  describe('scopeEmissionsMock', () => {
    it('has at least one month of data', () => {
      expect(scopeEmissionsMock.length).toBeGreaterThan(0);
    });

    it('each entry has month and three scopes', () => {
      for (const entry of scopeEmissionsMock) {
        expect(entry).toHaveProperty('month');
        expect(typeof entry.scope1).toBe('number');
        expect(typeof entry.scope2).toBe('number');
        expect(typeof entry.scope3).toBe('number');
      }
    });
  });

  describe('workplaceAlertsMock', () => {
    it('has valid severity levels', () => {
      const validSeverities = ['low', 'medium', 'high'];
      for (const alert of workplaceAlertsMock) {
        expect(validSeverities).toContain(alert.severity);
        expect(alert.message).toBeTruthy();
        expect(alert.id).toBeTruthy();
      }
    });
  });

  describe('workplaceReportEntriesMock', () => {
    it('has valid date format', () => {
      for (const entry of workplaceReportEntriesMock) {
        expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    });

    it('has positive CO2 values', () => {
      for (const entry of workplaceReportEntriesMock) {
        expect(entry.co2SavedKg).toBeGreaterThan(0);
        expect(entry.points).toBeGreaterThan(0);
      }
    });
  });

  describe('personalGoalsMock', () => {
    it('has valid category values', () => {
      const validCategories = ['energy', 'water', 'waste', 'transport'];
      for (const goal of personalGoalsMock) {
        expect(validCategories).toContain(goal.category);
        expect(goal.target).toBeGreaterThan(0);
        expect(goal.progress).toBeGreaterThanOrEqual(0);
        expect(goal.progress).toBeLessThanOrEqual(goal.target);
      }
    });
  });

  describe('workplaceGoalsMock', () => {
    it('has non-empty goals with valid structure', () => {
      expect(workplaceGoalsMock.length).toBeGreaterThan(0);
      for (const goal of workplaceGoalsMock) {
        expect(goal.id).toBeTruthy();
        expect(goal.title).toBeTruthy();
        expect(goal.target).toBeGreaterThan(0);
      }
    });
  });
});
