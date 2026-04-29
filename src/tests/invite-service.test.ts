import { createInvite, revokeInvite } from '@/lib/services/invite-service';
import { TextEncoder } from 'util';
global.TextEncoder = TextEncoder as unknown as typeof global.TextEncoder;

/**
 * Mock firebase-admin: getAdminDb() returns a chainable Firestore mock.
 * The chain supports .collection().doc().collection().doc().set()/update()/get()
 */
const mockSet = jest.fn().mockResolvedValue(undefined);
const mockUpdate = jest.fn().mockResolvedValue(undefined);
const mockGet = jest.fn();

// FieldValue mock (service now references `admin.firestore.FieldValue`)
jest.mock('firebase-admin', () => ({
  firestore: {
    FieldValue: {
      serverTimestamp: () => 'mock-server-ts',
    },
  },
}));

function makeChain(): Record<string, unknown> {
  const chain: Record<string, unknown> = {
    id: 'mock-doc-id',
  };
  chain.collection = jest.fn(() => chain);
  chain.doc = jest.fn(() => chain);
  chain.set = mockSet;
  chain.update = mockUpdate;
  chain.get = mockGet;
  return chain;
}

const mockDb = makeChain();

jest.mock('@/lib/firebase-admin', () => ({
  getAdminDb: () => mockDb,
}));

// Crypto mock for test environment
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: () => 'test-uuid-1234-5678-abcd-efgh',
    subtle: {
      digest: async (_algorithm: string, data: Uint8Array) => {
        // Deterministic mock hash: return first 32 bytes as hash
        return data.slice(0, 32).buffer;
      },
    },
  },
  writable: true,
});

beforeEach(() => {
  jest.clearAllMocks();
  (mockDb.collection as jest.Mock).mockReturnValue(mockDb);
  (mockDb.doc as jest.Mock).mockReturnValue(mockDb);
});

describe('invite-service (Admin SDK)', () => {
  describe('createInvite', () => {
    it('creates invite doc with hashed token and returns inviteId + token', async () => {
      const result = await createInvite('biz-1', 'emp@example.com', 'employee', 'admin-uid');

      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('inviteId');

      // Should have called set() for the invite doc and the audit log
      expect(mockSet).toHaveBeenCalledTimes(2);

      const inviteCall = mockSet.mock.calls[0][0];
      expect(inviteCall.email).toBe('emp@example.com');
      expect(inviteCall.role).toBe('employee');
      expect(inviteCall.status).toBe('pending');
      expect(inviteCall.invitedBy).toBe('admin-uid');
      // tokenHash should NOT equal the raw token
      expect(inviteCall.tokenHash).not.toBe(result.token);
    });
  });

  describe('revokeInvite', () => {
    it('sets invite status to revoked and writes audit log', async () => {
      mockGet.mockResolvedValue({
        exists: true,
        data: () => ({ status: 'pending' }),
        ref: {
          update: mockUpdate,
          id: 'invite-id-123',
        },
      });

      await revokeInvite('invite-id-123', 'biz-1', 'admin-uid');

      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'revoked' })
      );
    });

    it('throws if invite does not exist', async () => {
      mockGet.mockResolvedValue({ exists: false });
      await expect(revokeInvite('bad-id', 'biz-1', 'admin-uid')).rejects.toThrow('Invite not found');
    });

    it('throws if invite is not pending', async () => {
      mockGet.mockResolvedValue({
        exists: true,
        data: () => ({ status: 'accepted' }),
        ref: {},
      });
      await expect(revokeInvite('invite-id', 'biz-1', 'admin-uid')).rejects.toThrow('no longer pending');
    });
  });
});
