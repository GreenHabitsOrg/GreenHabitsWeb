/**
 * Tests for user goal CRUD operations.
 * The goal service is exported separately as `userGoalService` from user-service.
 */
import { userGoalService } from '@/lib/services/user-service';
import { getDocs, setDoc, deleteDoc, doc } from 'firebase/firestore';

jest.mock('firebase/firestore', () => {
  const actualFirestore = jest.requireActual('firebase/firestore');
  return {
    ...actualFirestore,
    getFirestore: jest.fn(() => ({})),
    doc: jest.fn((...args: unknown[]) => `mock-doc-${args.slice(1).join('-')}`),
    setDoc: jest.fn(),
    getDoc: jest.fn(),
    updateDoc: jest.fn(),
    deleteDoc: jest.fn(),
    addDoc: jest.fn().mockResolvedValue({ id: 'new-goal-id' }),
    collection: jest.fn((...args: unknown[]) => `mock-collection-${args.slice(1).join('-')}`),
    query: jest.fn((...args: unknown[]) => args[0]),
    where: jest.fn(),
    getDocs: jest.fn(),
    orderBy: jest.fn(),
    serverTimestamp: jest.fn(() => 'mock-timestamp'),
    Timestamp: {
      now: jest.fn(() => ({ toMillis: () => 1000 })),
      fromDate: jest.fn((date: Date) => ({ toMillis: () => date.getTime() }))
    },
  };
});

jest.mock('@/lib/firebase', () => ({
  db: {},
}));

describe('User Goal Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserGoals', () => {
    it('returns an array of goals with ids', async () => {
      const mockGoals = [
        { id: 'g1', data: () => ({ title: 'Reduce CO2', target: 100, progress: 50 }) },
        { id: 'g2', data: () => ({ title: 'Save Water', target: 200, progress: 80 }) },
      ];
      (getDocs as jest.Mock).mockResolvedValue({ docs: mockGoals });

      const goals = await userGoalService.getUserGoals('user123');

      expect(goals).toHaveLength(2);
      expect(goals[0].id).toBe('g1');
      expect(goals[0].title).toBe('Reduce CO2');
      expect(goals[1].id).toBe('g2');
    });

    it('returns empty array when no goals exist', async () => {
      (getDocs as jest.Mock).mockResolvedValue({ docs: [] });

      const goals = await userGoalService.getUserGoals('user123');
      expect(goals).toEqual([]);
    });
  });

  describe('createUserGoal', () => {
    it('creates a new goal and returns its ID', async () => {
      (setDoc as jest.Mock).mockResolvedValue(undefined);
      (doc as jest.Mock).mockImplementation((...args: unknown[]) => {
        if (args.length === 1) return { id: 'new-goal-id' }; // doc(collection(...))
        return `mock-doc-${args.slice(1).join('-')}`;
      });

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

      expect(setDoc).toHaveBeenCalled();
      expect(goalId).toBe('new-goal-id');
    });
  });

  describe('deleteUserGoal', () => {
    it('calls deleteDoc with correct reference', async () => {
      (deleteDoc as jest.Mock).mockResolvedValue(undefined);

      await userGoalService.deleteUserGoal('user123', 'goal-1');

      expect(deleteDoc).toHaveBeenCalled();
    });
  });
});
