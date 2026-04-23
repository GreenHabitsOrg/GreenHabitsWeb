import {
  verifyBusinessAdmin,
  verifyBusinessMembership,
  verifyBusinessAccess,
} from '@/lib/services/authorization-service';

/**
 * Mock firebase-admin so getAdminDb() returns a chainable Firestore mock.
 * This pattern supports: db.collection(x).doc(y).get() and
 * db.collection(x).doc(y).collection(z).doc(w).get()
 */
const mockGet = jest.fn();

function makeChain(): object {
  const chain: Record<string, unknown> = {};
  chain.collection = jest.fn(() => chain);
  chain.doc = jest.fn(() => chain);
  chain.get = mockGet;
  return chain;
}

const mockDb = makeChain();

jest.mock('@/lib/firebase-admin', () => ({
  getAdminDb: () => mockDb,
}));

beforeEach(() => {
  jest.clearAllMocks();
  // Reset chain references so each test gets fresh mocks
  (mockDb as Record<string, jest.Mock>).collection.mockReturnValue(mockDb);
  (mockDb as Record<string, jest.Mock>).doc.mockReturnValue(mockDb);
});

describe('authorization-service (Admin SDK)', () => {
  describe('verifyBusinessAdmin', () => {
    it('returns true when uid matches ownerId', async () => {
      mockGet.mockResolvedValue({
        exists: true,
        data: () => ({ ownerId: 'uid-a', adminId: null }),
      });
      expect(await verifyBusinessAdmin('uid-a', 'biz-1')).toBe(true);
    });

    it('returns true when uid matches adminId', async () => {
      mockGet.mockResolvedValue({
        exists: true,
        data: () => ({ ownerId: 'uid-x', adminId: 'uid-a' }),
      });
      expect(await verifyBusinessAdmin('uid-a', 'biz-1')).toBe(true);
    });

    it('returns false when uid does not match', async () => {
      mockGet.mockResolvedValue({
        exists: true,
        data: () => ({ ownerId: 'uid-x', adminId: 'uid-y' }),
      });
      expect(await verifyBusinessAdmin('uid-a', 'biz-1')).toBe(false);
    });

    it('returns false when business does not exist', async () => {
      mockGet.mockResolvedValue({ exists: false });
      expect(await verifyBusinessAdmin('uid-a', 'biz-1')).toBe(false);
    });
  });

  describe('verifyBusinessMembership', () => {
    it('returns true when member doc exists with active status', async () => {
      mockGet.mockResolvedValue({
        exists: true,
        data: () => ({ status: 'active' }),
      });
      expect(await verifyBusinessMembership('uid-a', 'biz-1')).toBe(true);
    });

    it('returns false when member doc status is inactive', async () => {
      mockGet.mockResolvedValue({
        exists: true,
        data: () => ({ status: 'inactive' }),
      });
      expect(await verifyBusinessMembership('uid-a', 'biz-1')).toBe(false);
    });

    it('returns false when member doc does not exist', async () => {
      mockGet.mockResolvedValue({ exists: false });
      expect(await verifyBusinessMembership('uid-a', 'biz-1')).toBe(false);
    });
  });

  describe('verifyBusinessAccess', () => {
    it('returns true if user is admin even if not in members', async () => {
      mockGet
        .mockResolvedValueOnce({ exists: true, data: () => ({ ownerId: 'uid-a' }) }) // admin check
        .mockResolvedValueOnce({ exists: false }); // member check
      expect(await verifyBusinessAccess('uid-a', 'biz-1')).toBe(true);
    });

    it('returns true if user is active member even if not admin', async () => {
      mockGet
        .mockResolvedValueOnce({ exists: true, data: () => ({ ownerId: 'uid-x' }) }) // admin check
        .mockResolvedValueOnce({ exists: true, data: () => ({ status: 'active' }) }); // member check
      expect(await verifyBusinessAccess('uid-a', 'biz-1')).toBe(true);
    });

    it('returns false if neither admin nor member', async () => {
      mockGet
        .mockResolvedValueOnce({ exists: true, data: () => ({ ownerId: 'uid-x' }) })
        .mockResolvedValueOnce({ exists: false });
      expect(await verifyBusinessAccess('uid-a', 'biz-1')).toBe(false);
    });
  });
});
