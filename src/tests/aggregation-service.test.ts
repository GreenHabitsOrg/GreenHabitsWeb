import { getWorkplaceOverview, getEmployeeTaskSummary } from '@/lib/services/aggregation-service';

/**
 * Mock firebase-admin: getAdminDb() returns a chainable Firestore mock.
 *
 * The aggregation service calls patterns like:
 *   db.collection(x).doc(y).collection(z).get()
 *   db.collection(x).doc(y).collection(z).orderBy(...).limit(...).get()
 *   db.collection(x).doc(y).get()
 */

const mockGet = jest.fn();
const mockLimit = jest.fn();
const mockOrderBy = jest.fn();
const mockWhere = jest.fn();

function makeChain(): Record<string, unknown> {
  const chain: Record<string, unknown> = {
    id: 'mock-id',
  };
  chain.collection = jest.fn(() => chain);
  chain.doc = jest.fn(() => chain);
  chain.get = mockGet;
  chain.orderBy = mockOrderBy;
  chain.limit = mockLimit;
  chain.where = mockWhere;
  return chain;
}

const mockDb = makeChain();

jest.mock('@/lib/firebase-admin', () => ({
  getAdminDb: () => mockDb,
}));

beforeEach(() => {
  jest.clearAllMocks();
  (mockDb.collection as jest.Mock).mockReturnValue(mockDb);
  (mockDb.doc as jest.Mock).mockReturnValue(mockDb);
  (mockOrderBy as jest.Mock).mockReturnValue(mockDb);
  (mockLimit as jest.Mock).mockReturnValue(mockDb);
  (mockWhere as jest.Mock).mockReturnValue(mockDb);
});

// Helper: build a mock snapshot
function snap(docs: object[], empty?: boolean) {
  const d = docs;
  return {
    empty: empty !== undefined ? empty : docs.length === 0,
    docs: d,
    some: (fn: (v: object) => boolean) => d.some(fn),
    forEach: (fn: (v: object) => void) => d.forEach(fn),
  };
}

describe('aggregation-service (Admin SDK)', () => {
  describe('getWorkplaceOverview', () => {
    it('returns empty overview when no members or employees exist', async () => {
      mockGet
        .mockResolvedValueOnce(snap([], true))  // members
        .mockResolvedValueOnce(snap([], true));  // legacy employees

      const result = await getWorkplaceOverview('biz-1');

      expect(typeof result.totalCarbonFootprintTons).toBe('number');
      expect(result.totalCarbonFootprintTons).toBe(0);
      expect(Array.isArray(result.alerts)).toBe(true);
      expect(Array.isArray(result.scopeEmissions)).toBe(true);
    });

    it('returns source="firestore" when ESG data exists', async () => {
      const memberDoc = { data: () => ({ status: 'active' }) };
      const esgDoc = {
        data: () => ({
          overallEsgScore: 82,
          esgTrendPercent: 3.5,
          scope1Tons: 30,
          scope2Tons: 20,
          scope3Tons: 50,
          updatedAt: new Date(),
        }),
      };
      const resourceDoc = {
        data: () => ({
          energy: { totalKwh: 100000, renewablePercent: 70, fossilPercent: 30, efficiencyInitiatives: 5 },
          waste: { totalWasteTons: 60, recyclingRatePercent: 75, hazardousWasteTons: 3 },
          water: { consumedM3: 12000, recycledM3: 3500, stressedAreaImpact: 'Low' },
          biodiversity: { landUseHectares: 20, ecosystemImpact: 'Minimal' },
          updatedAt: new Date(),
        }),
      };

      mockGet
        .mockResolvedValueOnce(snap([memberDoc]))  // members
        .mockResolvedValueOnce(snap([esgDoc]))     // esgMetrics
        .mockResolvedValueOnce(snap([resourceDoc])) // resourceMetrics
        .mockResolvedValueOnce(snap([]))            // targets
        .mockResolvedValueOnce(snap([]));           // alerts

      const result = await getWorkplaceOverview('biz-1');
      expect(result.source).toBe('firestore');
      expect(result.overallEsgScore).toBe(82);
      expect(result.energy.renewablePercent).toBe(70);
    });
  });

  describe('getEmployeeTaskSummary', () => {
    it('returns empty array when no members or employees', async () => {
      mockGet
        .mockResolvedValueOnce(snap([], true))  // members
        .mockResolvedValueOnce(snap([], true));  // legacy employees

      const result = await getEmployeeTaskSummary('biz-1', '2026-01-01', '2026-03-31', true);
      expect(result).toEqual([]);
    });

    it('applies anonymization when hideIdentities=true', async () => {
      const memberDoc = { id: 'uid-1', data: () => ({ status: 'active' }) };
      const taskDoc = { id: 'task-1', data: () => ({ co2: 5, points: 10, title: 'LED Swap', category: 'energy' }) };
      const completionDoc = { data: () => ({ taskId: 'task-1', date: '2026-02-10' }) };
      const userDoc = { exists: true, data: () => ({ displayName: 'Alice Smith' }) };

      mockGet
        .mockResolvedValueOnce(snap([memberDoc]))         // members
        .mockResolvedValueOnce(userDoc)                   // user doc for uid-1
        .mockResolvedValueOnce(snap([taskDoc]))            // tasks
        .mockResolvedValueOnce(snap([completionDoc]));     // taskCompletions

      const result = await getEmployeeTaskSummary('biz-1', '2026-01-01', '2026-03-31', true);
      // With hideIdentities, label should NOT be the real name
      expect(result.every((e) => !e.label.includes('Alice'))).toBe(true);
      expect(result[0].task).toBe('LED Swap');
    });
  });
});
