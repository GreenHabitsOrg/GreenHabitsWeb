/**
 * Tests for the Admin SDK-based verify-token utility.
 *
 * Mocks firebase-admin so no real credentials are required in test.
 */

// Mock next/server
jest.mock('next/server', () => ({
  NextRequest: jest.fn(),
  NextResponse: { json: jest.fn() },
}));

// Mock firebase-admin module and getAdminAuth helper
const mockVerifyIdToken = jest.fn();
jest.mock('@/lib/firebase-admin', () => ({
  getAdminAuth: () => ({
    verifyIdToken: mockVerifyIdToken,
  }),
}));

import { NextRequest } from 'next/server';
import { verifyFirebaseToken } from '@/lib/utils/verify-token';

function makeReq(authHeader: string | null): NextRequest {
  return {
    headers: {
      get: (key: string) => (key === 'authorization' ? authHeader : null),
    },
  } as unknown as NextRequest;
}

describe('verifyFirebaseToken (Admin SDK)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns null when no authorization header is present', async () => {
    const result = await verifyFirebaseToken(makeReq(null));
    expect(result).toBeNull();
    expect(mockVerifyIdToken).not.toHaveBeenCalled();
  });

  it('returns null when authorization header is not Bearer format', async () => {
    const result = await verifyFirebaseToken(makeReq('Basic abc'));
    expect(result).toBeNull();
    expect(mockVerifyIdToken).not.toHaveBeenCalled();
  });

  it('returns null when Bearer token is empty after trimming', async () => {
    const result = await verifyFirebaseToken(makeReq('Bearer   '));
    expect(result).toBeNull();
    expect(mockVerifyIdToken).not.toHaveBeenCalled();
  });

  it('returns uid when verifyIdToken resolves with a decoded token', async () => {
    mockVerifyIdToken.mockResolvedValue({ uid: 'uid-123', email: 'test@example.com' });
    const result = await verifyFirebaseToken(makeReq('Bearer valid-token'));
    expect(result).toBe('uid-123');
    expect(mockVerifyIdToken).toHaveBeenCalledWith('valid-token', true);
  });

  it('returns null when verifyIdToken throws (invalid token)', async () => {
    mockVerifyIdToken.mockRejectedValue(new Error('Firebase: Invalid token'));
    const result = await verifyFirebaseToken(makeReq('Bearer bad-token'));
    expect(result).toBeNull();
  });

  it('returns null when verifyIdToken throws (revoked token)', async () => {
    const revokedError = Object.assign(new Error('Token revoked'), { code: 'auth/id-token-revoked' });
    mockVerifyIdToken.mockRejectedValue(revokedError);
    const result = await verifyFirebaseToken(makeReq('Bearer revoked-token'));
    expect(result).toBeNull();
  });

  it('returns null when verifyIdToken throws (expired token)', async () => {
    const expiredError = Object.assign(new Error('Token expired'), { code: 'auth/id-token-expired' });
    mockVerifyIdToken.mockRejectedValue(expiredError);
    const result = await verifyFirebaseToken(makeReq('Bearer expired-token'));
    expect(result).toBeNull();
  });
});
