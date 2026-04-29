import { userService } from '@/lib/services/user-service';

/**
 * Mock firebase-admin: getAdminDb() returns a chainable Firestore mock.
 */
const mockGet = jest.fn();
const mockSet = jest.fn().mockResolvedValue(undefined);
const mockUpdate = jest.fn().mockResolvedValue(undefined);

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
  chain.get = mockGet;
  chain.set = mockSet;
  chain.update = mockUpdate;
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
