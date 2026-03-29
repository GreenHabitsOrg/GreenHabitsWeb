import { verifyBusinessAdmin, verifyBusinessMembership, verifyBusinessAccess } from '@/lib/services/authorization-service';
import { doc, getDoc } from 'firebase/firestore';

jest.mock('firebase/firestore', () => ({
  ...jest.requireActual('firebase/firestore'),
  doc: jest.fn(),
  getDoc: jest.fn(),
}));

jest.mock('@/lib/firebase', () => ({ db: {} }));

const mockGetDoc = getDoc as jest.Mock;
const mockDoc = doc as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  mockDoc.mockReturnValue('mock-ref');
});

describe('authorization-service', () => {
  describe('verifyBusinessAdmin', () => {
    it('returns true when uid matches ownerId', async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => true,
        data: () => ({ ownerId: 'uid-a', adminId: null }),
      });
      expect(await verifyBusinessAdmin('uid-a', 'biz-1')).toBe(true);
    });

    it('returns true when uid matches adminId', async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => true,
        data: () => ({ ownerId: 'uid-x', adminId: 'uid-a' }),
      });
      expect(await verifyBusinessAdmin('uid-a', 'biz-1')).toBe(true);
    });

    it('returns false when uid does not match', async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => true,
        data: () => ({ ownerId: 'uid-x', adminId: 'uid-y' }),
      });
      expect(await verifyBusinessAdmin('uid-a', 'biz-1')).toBe(false);
    });

    it('returns false when business does not exist', async () => {
      mockGetDoc.mockResolvedValue({ exists: () => false });
      expect(await verifyBusinessAdmin('uid-a', 'biz-1')).toBe(false);
    });
  });

  describe('verifyBusinessMembership', () => {
    it('returns true when member doc exists with active status', async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => true,
        data: () => ({ status: 'active' }),
      });
      expect(await verifyBusinessMembership('uid-a', 'biz-1')).toBe(true);
    });

    it('returns false when member doc status is inactive', async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => true,
        data: () => ({ status: 'inactive' }),
      });
      expect(await verifyBusinessMembership('uid-a', 'biz-1')).toBe(false);
    });

    it('returns false when member doc does not exist', async () => {
      mockGetDoc.mockResolvedValue({ exists: () => false });
      expect(await verifyBusinessMembership('uid-a', 'biz-1')).toBe(false);
    });
  });

  describe('verifyBusinessAccess', () => {
    it('returns true if user is admin even if not in members', async () => {
      mockGetDoc
        .mockResolvedValueOnce({ exists: () => true, data: () => ({ ownerId: 'uid-a' }) }) // admin check
        .mockResolvedValueOnce({ exists: () => false }); // member check
      expect(await verifyBusinessAccess('uid-a', 'biz-1')).toBe(true);
    });

    it('returns true if user is active member even if not admin', async () => {
      mockGetDoc
        .mockResolvedValueOnce({ exists: () => true, data: () => ({ ownerId: 'uid-x' }) }) // admin check
        .mockResolvedValueOnce({ exists: () => true, data: () => ({ status: 'active' }) }); // member check
      expect(await verifyBusinessAccess('uid-a', 'biz-1')).toBe(true);
    });

    it('returns false if neither admin nor member', async () => {
      mockGetDoc
        .mockResolvedValueOnce({ exists: () => true, data: () => ({ ownerId: 'uid-x' }) })
        .mockResolvedValueOnce({ exists: () => false });
      expect(await verifyBusinessAccess('uid-a', 'biz-1')).toBe(false);
    });
  });
});
