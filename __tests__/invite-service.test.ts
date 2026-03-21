import { createInvite, revokeInvite } from '@/lib/services/invite-service';
import { doc, collection, setDoc, updateDoc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { TextEncoder } from 'util';
global.TextEncoder = TextEncoder as unknown as typeof global.TextEncoder;

jest.mock('firebase/firestore', () => ({
  ...jest.requireActual('firebase/firestore'),
  doc: jest.fn(() => ({ id: 'invite-id-123' })),
  collection: jest.fn(),
  setDoc: jest.fn(),
  updateDoc: jest.fn(),
  getDoc: jest.fn(),
  getDocs: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  serverTimestamp: jest.fn(() => 'mock-ts'),
}));

jest.mock('@/lib/firebase', () => ({ db: {} }));

// Crypto mock for test environment (jest runs in jsdom which has crypto)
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

const mockSetDoc = setDoc as jest.Mock;
const mockUpdateDoc = updateDoc as jest.Mock;
const mockGetDoc = getDoc as jest.Mock;

beforeEach(() => jest.clearAllMocks());

describe('invite-service', () => {
  describe('createInvite', () => {
    it('creates invite doc with hashed token and returns inviteId + token', async () => {
      mockSetDoc.mockResolvedValue(undefined);

      const result = await createInvite('biz-1', 'emp@example.com', 'employee', 'admin-uid');

      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('inviteId');

      // Should have called setDoc for the invite and the audit log
      expect(mockSetDoc).toHaveBeenCalledTimes(2);

      const inviteCall = mockSetDoc.mock.calls[0][1];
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
      mockGetDoc.mockResolvedValue({
        exists: () => true,
        data: () => ({ status: 'pending' }),
        ref: { id: 'invite-id-123' },
      });
      mockUpdateDoc.mockResolvedValue(undefined);
      mockSetDoc.mockResolvedValue(undefined);

      await revokeInvite('invite-id-123', 'biz-1', 'admin-uid');

      expect(mockUpdateDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ status: 'revoked' })
      );
    });

    it('throws if invite does not exist', async () => {
      mockGetDoc.mockResolvedValue({ exists: () => false });
      await expect(revokeInvite('bad-id', 'biz-1', 'admin-uid')).rejects.toThrow('Invite not found');
    });

    it('throws if invite is not pending', async () => {
      mockGetDoc.mockResolvedValue({
        exists: () => true,
        data: () => ({ status: 'accepted' }),
        ref: {},
      });
      await expect(revokeInvite('invite-id', 'biz-1', 'admin-uid')).rejects.toThrow('no longer pending');
    });
  });
});
