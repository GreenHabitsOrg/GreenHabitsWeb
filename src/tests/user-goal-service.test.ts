/**
 * Tests for user goal CRUD operations.
 * The goal service is exported separately as `userGoalService` from user-service.
 */
import { userGoalService } from '@/lib/services/user-service';

// ── Admin SDK mock ─────────────────────────────────────────────────────────────
const mockGet = jest.fn();
const mockSet = jest.fn().mockResolvedValue(undefined);
const mockUpdate = jest.fn().mockResolvedValue(undefined);
const mockDelete = jest.fn().mockResolvedValue(undefined);

jest.mock('firebase-admin', () => ({
  firestore: {
    FieldValue: { serverTimestamp: () => 'mock-server-ts' },
  },
}));

function makeChain(): Record<string, unknown> {
  const chain: Record<string, unknown> = { id: 'new-goal-id' };
  chain.collection = jest.fn(() => chain);
  chain.doc = jest.fn(() => chain);
  chain.get = mockGet;
  chain.set = mockSet;
  chain.update = mockUpdate;
  chain.delete = mockDelete;
  chain.where = jest.fn(() => chain);
  chain.orderBy = jest.fn(() => chain);
  chain.limit = jest.fn(() => chain);
  chain.ref = chain; // goalSnap.ref.update(...)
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
  (mockDb.where as jest.Mock).mockReturnValue(mockDb);
  (mockDb.limit as jest.Mock).mockReturnValue(mockDb);
});

describe('User Goal Service (Admin SDK)', () => {
  describe('getUserGoals', () => {
    it('returns an array of goals with ids', async () => {
      const mockGoalDocs = [
        { id: 'g1', data: () => ({ title: 'Reduce CO2', target: 100, progress: 50 }) },
        { id: 'g2', data: () => ({ title: 'Save Water', target: 200, progress: 80 }) },
      ];
      mockGet.mockResolvedValue({ docs: mockGoalDocs });

      const goals = await userGoalService.getUserGoals('user123');

      expect(goals).toHaveLength(2);
      expect(goals[0].id).toBe('g1');
      expect(goals[0].title).toBe('Reduce CO2');
      expect(goals[1].id).toBe('g2');
    });

    it('returns empty array when no goals exist', async () => {
      mockGet.mockResolvedValue({ docs: [] });

      const goals = await userGoalService.getUserGoals('user123');
      expect(goals).toEqual([]);
    });
  });

  describe('createUserGoal', () => {
    it('creates a new goal and returns its ID', async () => {
      const goalData = {
        title: 'Plant Trees',
        category: 'waste',
        target: 10,
        progress: 0,
        periodStart: '2026-03-01',
        periodEnd: '2026-03-31',
        periodLabel: 'March 2026',
      };

      const goalId = await userGoalService.createUserGoal('user123', goalData);

      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Plant Trees', category: 'waste', progress: 0 })
      );
      expect(goalId).toBe('new-goal-id');
    });
  });

  describe('deleteUserGoal', () => {
    it('calls delete with correct reference', async () => {
      await userGoalService.deleteUserGoal('user123', 'goal-1');
      expect(mockDelete).toHaveBeenCalled();
    });
  });
});

// ── H-B: syncGoalProgress ──────────────────────────────────────────────────────

describe('syncGoalProgress', () => {
  // Helper: make a goalSnap mock with a ref that carries mockUpdate
  function makeGoalSnap(goalData: Record<string, unknown>) {
    return {
      exists: true,
      data: () => goalData,
      ref: { update: mockUpdate },
    };
  }

  it('returns early without calling update when goal does not exist', async () => {
    mockGet.mockResolvedValue({ exists: false });

    await userGoalService.syncGoalProgress('uid1', 'missing-goal');

    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('counts all docs (snap.size) when goal has no taskIds', async () => {
    const goalSnap = makeGoalSnap({ periodStart: '2026-05-01', periodEnd: '2026-05-31' });
    const completionSnap = {
      size: 3,
      docs: [
        { data: () => ({ taskId: 'ta' }) },
        { data: () => ({ taskId: 'tb' }) },
        { data: () => ({ taskId: 'tc' }) },
      ],
    };
    mockGet
      .mockResolvedValueOnce(goalSnap)
      .mockResolvedValueOnce(completionSnap);

    await userGoalService.syncGoalProgress('uid1', 'goal1');

    expect(mockUpdate).toHaveBeenCalledWith({ progress: 3, updatedAt: 'mock-server-ts' });
  });

  it('counts all docs (snap.size) when goal has an empty taskIds array', async () => {
    const goalSnap = makeGoalSnap({
      periodStart: '2026-05-01',
      periodEnd: '2026-05-31',
      taskIds: [],
    });
    const completionSnap = {
      size: 2,
      docs: [{ data: () => ({ taskId: 'ta' }) }, { data: () => ({ taskId: 'tb' }) }],
    };
    mockGet
      .mockResolvedValueOnce(goalSnap)
      .mockResolvedValueOnce(completionSnap);

    await userGoalService.syncGoalProgress('uid1', 'goal2');

    expect(mockUpdate).toHaveBeenCalledWith({ progress: 2, updatedAt: 'mock-server-ts' });
  });

  it('post-filters by taskIds: only counts docs whose taskId is in goal.taskIds', async () => {
    const goalSnap = makeGoalSnap({
      periodStart: '2026-05-01',
      periodEnd: '2026-05-31',
      taskIds: ['task1', 'task3'],
    });
    // 3 docs — task2 should be excluded
    const completionSnap = {
      size: 3,
      docs: [
        { data: () => ({ taskId: 'task1' }) },
        { data: () => ({ taskId: 'task2' }) },
        { data: () => ({ taskId: 'task3' }) },
      ],
    };
    mockGet
      .mockResolvedValueOnce(goalSnap)
      .mockResolvedValueOnce(completionSnap);

    await userGoalService.syncGoalProgress('uid1', 'goal3');

    expect(mockUpdate).toHaveBeenCalledWith({ progress: 2, updatedAt: 'mock-server-ts' });
  });

  it('calls update with correct progress and updatedAt on the goal ref', async () => {
    const goalSnap = makeGoalSnap({ periodStart: '2026-05-01', periodEnd: '2026-05-31' });
    const completionSnap = { size: 5, docs: [] };
    mockGet
      .mockResolvedValueOnce(goalSnap)
      .mockResolvedValueOnce(completionSnap);

    await userGoalService.syncGoalProgress('uid1', 'goal4');

    expect(mockUpdate).toHaveBeenCalledTimes(1);
    expect(mockUpdate).toHaveBeenCalledWith({ progress: 5, updatedAt: 'mock-server-ts' });
  });

  it('applies category filter when goal.category is defined', async () => {
    const goalSnap = makeGoalSnap({
      periodStart: '2026-05-01',
      periodEnd: '2026-05-31',
      category: 'water',
    });
    const completionSnap = { size: 1, docs: [{ data: () => ({ taskId: 'ta' }) }] };
    mockGet
      .mockResolvedValueOnce(goalSnap)
      .mockResolvedValueOnce(completionSnap);

    await userGoalService.syncGoalProgress('uid1', 'goal5');

    expect(mockDb.where as jest.Mock).toHaveBeenCalledWith('category', '==', 'water');
    expect(mockUpdate).toHaveBeenCalledWith({ progress: 1, updatedAt: 'mock-server-ts' });
  });
});
