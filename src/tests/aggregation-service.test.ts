import { getWorkplaceOverview, getEmployeeTaskSummary } from '@/lib/services/aggregation-service';
import { getDocs } from 'firebase/firestore';

jest.mock('firebase/firestore', () => ({
  ...jest.requireActual('firebase/firestore'),
  collection: jest.fn(),
  query: jest.fn(),
  orderBy: jest.fn(),
  limit: jest.fn(),
  getDocs: jest.fn(),
  doc: jest.fn(),
  getDoc: jest.fn(),
}));

jest.mock('@/lib/firebase', () => ({ db: {} }));

const mockGetDocs = getDocs as jest.Mock;

beforeEach(() => jest.clearAllMocks());

describe('aggregation-service', () => {
  describe('getWorkplaceOverview', () => {
    it('returns empty overview with source-less data when no members or employees exist', async () => {
      // First call: members check (empty) -> Second call: legacy employees check (empty)
      mockGetDocs
        .mockResolvedValueOnce({ empty: true, docs: [] })  // members
        .mockResolvedValueOnce({ empty: true, docs: [] }); // legacy employees

      const result = await getWorkplaceOverview('biz-1');

      // buildEmptyOverview returns mock-shaped data with zeroed values
      expect(typeof result.totalCarbonFootprintTons).toBe('number');
      expect(typeof result.overallEsgScore).toBe('number');
      expect(Array.isArray(result.alerts)).toBe(true);
      expect(Array.isArray(result.scopeEmissions)).toBe(true);
    });

    it('returns source="firestore" when ESG data exists', async () => {
      const mockMemberDoc = {
        data: () => ({ status: 'active' }),
      };
      const mockEsgDoc = {
        data: () => ({
          overallEsgScore: 82,
          esgTrendPercent: 3.5,
          scope1Tons: 30,
          scope2Tons: 20,
          scope3Tons: 50,
          updatedAt: new Date(),
        }),
      };
      const mockResourceDoc = {
        data: () => ({
          energy: { totalKwh: 100000, renewablePercent: 70, fossilPercent: 30, efficiencyInitiatives: 5 },
          waste: { totalWasteTons: 60, recyclingRatePercent: 75, hazardousWasteTons: 3 },
          water: { consumedM3: 12000, recycledM3: 3500, stressedAreaImpact: 'Low' },
          biodiversity: { landUseHectares: 20, ecosystemImpact: 'Minimal' },
          updatedAt: new Date(),
        }),
      };

      mockGetDocs
        .mockResolvedValueOnce({ empty: false, docs: [mockMemberDoc], some: () => true, forEach: (cb: (v: typeof mockMemberDoc) => void) => [mockMemberDoc].forEach(cb) }) // members
        .mockResolvedValueOnce({ empty: false, docs: [mockEsgDoc], forEach: (cb: (v: typeof mockEsgDoc) => void) => [mockEsgDoc].forEach(cb) })   // esgMetrics
        .mockResolvedValueOnce({ empty: false, docs: [mockResourceDoc], forEach: (cb: (v: typeof mockResourceDoc) => void) => [mockResourceDoc].forEach(cb) }) // resourceMetrics
        .mockResolvedValueOnce({ empty: true, docs: [], forEach: (cb: () => void) => [].forEach(cb) })               // targets
        .mockResolvedValueOnce({ empty: true, docs: [], forEach: (cb: () => void) => [].forEach(cb) });              // alerts

      const result = await getWorkplaceOverview('biz-1');
      expect(result.source).toBe('firestore');
      expect(result.overallEsgScore).toBe(82);
      expect(result.energy.renewablePercent).toBe(70);
    });
  });

  describe('getEmployeeTaskSummary', () => {
    it('returns empty array when no members or employees', async () => {
      mockGetDocs.mockResolvedValue({ empty: true, docs: [], forEach: (cb: () => void) => [].forEach(cb) });

      const result = await getEmployeeTaskSummary('biz-1', '2026-01-01', '2026-03-31', true);
      expect(result).toEqual([]);
    });

    it('applies anonymization when hideIdentities=true', async () => {
      const memberDocs = [
        { id: 'uid-1', data: () => ({ status: 'active' }) },
      ];
      const taskDocs = [
        { id: 'task-1', data: () => ({ co2: 5, points: 10, title: 'LED Swap', category: 'energy' }) },
      ];
      const completionDocs = [
        { data: () => ({ taskId: 'task-1', date: '2026-02-10' }) },
      ];

      const { getDoc } = jest.requireMock('firebase/firestore');
      (getDoc as jest.Mock).mockResolvedValue({
        exists: () => true,
        data: () => ({ displayName: 'Alice Smith' }),
      });

      mockGetDocs
        .mockResolvedValueOnce({ empty: false, docs: memberDocs, forEach: (cb: (v: typeof memberDocs[0]) => void) => memberDocs.forEach(cb) }) // members
        .mockResolvedValueOnce({ empty: false, docs: taskDocs, forEach: (cb: (v: typeof taskDocs[0]) => void) => taskDocs.forEach(cb) })   // tasks
        .mockResolvedValueOnce({ empty: false, docs: completionDocs, forEach: (cb: (v: typeof completionDocs[0]) => void) => completionDocs.forEach(cb) }); // completions

      const result = await getEmployeeTaskSummary('biz-1', '2026-01-01', '2026-03-31', true);
      // With hideIdentities, label should NOT be the real name
      expect(result.every(e => !e.label.includes('Alice'))).toBe(true);
    });
  });
});
