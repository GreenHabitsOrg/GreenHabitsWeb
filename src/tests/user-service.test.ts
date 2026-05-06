import { userService } from '@/lib/services/user-service';

/**
 * Mock firebase-admin: getAdminDb() returns a chainable Firestore mock.
 */
const mockGet = jest.fn();
const mockSet = jest.fn().mockResolvedValue(undefined);
const mockUpdate = jest.fn().mockResolvedValue(undefined);
const mockGetAll = jest.fn();

// FieldValue mock (service now references `admin.firestore.FieldValue`)
jest.mock('firebase-admin', () => ({
  firestore: {
    FieldValue: {
      serverTimestamp: () => 'mock-server-ts',
    },
  },
}));

function makeChain(): Record<string, unknown> {
  const chain: Record<string, unknown> = { id: 'mock-id' };
  chain.collection = jest.fn(() => chain);
  chain.doc = jest.fn(() => chain);
  chain.where = jest.fn(() => chain);
  chain.orderBy = jest.fn(() => chain);
  chain.limit = jest.fn(() => chain);
  chain.get = mockGet;
  chain.set = mockSet;
  chain.update = mockUpdate;
  chain.getAll = mockGetAll;
  chain.ref = chain;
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
  (mockDb.orderBy as jest.Mock).mockReturnValue(mockDb);
  (mockDb.limit as jest.Mock).mockReturnValue(mockDb);
});

describe('User Service (Admin SDK)', () => {
  describe('getUserProfile', () => {
    it('returns null if user does not exist', async () => {
      mockGet.mockResolvedValue({ exists: false });

      const profile = await userService.getUserProfile('non-existent-uid');
      expect(profile).toBeNull();
    });

    it('returns the profile data with uid from snap.id if it exists', async () => {
      const mockProfile = { displayName: 'John Doe', role: 'user' };
      mockGet.mockResolvedValue({
        exists: true,
        id: 'existing-uid',
        data: () => mockProfile,
      });

      const profile = await userService.getUserProfile('existing-uid');
      expect(profile).toEqual({ uid: 'existing-uid', ...mockProfile });
      expect(profile!.uid).toBe('existing-uid');
    });
  });

  describe('updateUserProfile', () => {
    it('calls update with correct arguments including updatedAt', async () => {
      await userService.updateUserProfile('user123', { displayName: 'New Name' });

      expect(mockUpdate).toHaveBeenCalledWith({
        displayName: 'New Name',
        updatedAt: 'mock-server-ts',
      });
    });
  });
});

// ── H-A: getUserDashboardStats ─────────────────────────────────────────────────

describe('getUserDashboardStats', () => {
  it('returns empty result when snapshot is empty', async () => {
    mockGet.mockResolvedValue({ empty: true, docs: [], forEach: jest.fn() });

    const result = await userService.getUserDashboardStats('uid1', '2026-05-01', '2026-05-31');

    expect(result).toEqual({ completions: [], totalCO2: 0, totalPoints: 0 });
    expect(mockGetAll).not.toHaveBeenCalled();
  });

  it('modern schema path: uses embedded co2SavedKg/pointsEarned; does not call getAll', async () => {
    const docs = [
      {
        id: 'c1',
        data: () => ({ date: '2026-05-01', taskId: 'task1', co2SavedKg: 1.5, pointsEarned: 30, category: 'water' }),
      },
    ];
    mockGet.mockResolvedValue({
      empty: false,
      docs,
      forEach: function (cb: (d: typeof docs[0]) => void) { this.docs.forEach(cb); },
    });

    const result = await userService.getUserDashboardStats('uid1', '2026-05-01', '2026-05-31');

    expect(mockGetAll).not.toHaveBeenCalled();
    expect(result.totalCO2).toBeCloseTo(1.5);
    expect(result.totalPoints).toBe(30);
    expect(result.completions).toHaveLength(1);
    expect(result.completions[0].co2).toBeCloseTo(1.5);
    expect(result.completions[0].points).toBe(30);
    expect(result.completions[0].category).toBe('water');
  });

  it('legacy fallback: completions without embedded fields trigger getAll with task catalog values', async () => {
    const docs = [
      {
        id: 'c2',
        data: () => ({ date: '2026-05-01', taskId: 'task2' }), // no co2SavedKg, no pointsEarned
      },
    ];
    mockGet.mockResolvedValue({
      empty: false,
      docs,
      forEach: function (cb: (d: typeof docs[0]) => void) { this.docs.forEach(cb); },
    });
    mockGetAll.mockResolvedValue([
      { id: 'task2', exists: true, data: () => ({ co2: 2.0, points: 50, title: 'Save Water', category: 'water' }) },
    ]);

    const result = await userService.getUserDashboardStats('uid1', '2026-05-01', '2026-05-31');

    expect(mockGetAll).toHaveBeenCalledTimes(1);
    expect(result.totalCO2).toBeCloseTo(2.0);
    expect(result.totalPoints).toBe(50);
    expect(result.completions[0].co2).toBeCloseTo(2.0);
    expect(result.completions[0].points).toBe(50);
  });

  it('mixed schema: modern docs use embedded values; legacy docs use catalog; getAll called with only legacy taskIds', async () => {
    // c1 is modern (has embedded fields), c2 is legacy (missing pointsEarned)
    const docs = [
      {
        id: 'c1',
        data: () => ({ date: '2026-05-01', taskId: 'task1', co2SavedKg: 1.0, pointsEarned: 20, category: 'energy' }),
      },
      {
        id: 'c2',
        data: () => ({ date: '2026-05-02', taskId: 'task2' }), // legacy
      },
    ];
    mockGet.mockResolvedValue({
      empty: false,
      docs,
      forEach: function (cb: (d: typeof docs[0]) => void) { this.docs.forEach(cb); },
    });
    mockGetAll.mockResolvedValue([
      { id: 'task2', exists: true, data: () => ({ co2: 3.0, points: 60, title: 'Recycle', category: 'waste' }) },
    ]);

    const result = await userService.getUserDashboardStats('uid1', '2026-05-01', '2026-05-31');

    // getAll should only be called with the legacy taskId (task2), not task1
    expect(mockGetAll).toHaveBeenCalledTimes(1);
    const calledArgs: string[] = (mockGetAll as jest.Mock).mock.calls[0];
    // The refs passed to getAll are doc refs; verify only one ref was passed (for task2)
    expect(calledArgs).toHaveLength(1);

    // modern doc uses embedded values
    const modernCompletion = result.completions.find((c) => c.taskId === 'task1');
    expect(modernCompletion?.co2).toBeCloseTo(1.0);
    expect(modernCompletion?.points).toBe(20);

    // legacy doc uses catalog values
    const legacyCompletion = result.completions.find((c) => c.taskId === 'task2');
    expect(legacyCompletion?.co2).toBeCloseTo(3.0);
    expect(legacyCompletion?.points).toBe(60);
  });

  it('correctly accumulates totalCO2 and totalPoints across all completions', async () => {
    const docs = [
      {
        id: 'c1',
        data: () => ({ date: '2026-05-01', taskId: 't1', co2SavedKg: 1.0, pointsEarned: 10, category: 'water' }),
      },
      {
        id: 'c2',
        data: () => ({ date: '2026-05-02', taskId: 't2', co2SavedKg: 2.5, pointsEarned: 25, category: 'energy' }),
      },
      {
        id: 'c3',
        data: () => ({ date: '2026-05-03', taskId: 't3', co2SavedKg: 0.5, pointsEarned: 5, category: 'waste' }),
      },
    ];
    mockGet.mockResolvedValue({
      empty: false,
      docs,
      forEach: function (cb: (d: typeof docs[0]) => void) { this.docs.forEach(cb); },
    });

    const result = await userService.getUserDashboardStats('uid1', '2026-05-01', '2026-05-31');

    expect(result.totalCO2).toBeCloseTo(4.0);
    expect(result.totalPoints).toBe(40);
    expect(result.completions).toHaveLength(3);
  });
});
