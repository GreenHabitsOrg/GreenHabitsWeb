import { NextRequest } from 'next/server';

/**
 * Tests for verify-token utility.
 * Mocks the fetch call to Google's Identity Toolkit API.
 */

// Import after mocks// We need to mock the module since it imports NextRequest
jest.mock('next/server', () => ({
  NextRequest: jest.fn(),
  NextResponse: { json: jest.fn() },
}));

// Mock global fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Import after mocks
import { verifyFirebaseToken } from '@/lib/utils/verify-token';

describe('verifyFirebaseToken', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.FIREBASE_API_KEY = 'test-api-key';
  });

  it('returns null when no authorization header is present', async () => {
    const req = { headers: { get: () => null } } as unknown as NextRequest;
    const result = await verifyFirebaseToken(req);
    expect(result).toBeNull();
  });

  it('returns null when authorization header is not Bearer format', async () => {
    const req = { headers: { get: (key: string) => key === 'authorization' ? 'Basic abc' : null } } as unknown as NextRequest;
    const result = await verifyFirebaseToken(req);
    expect(result).toBeNull();
  });

  it('returns null when token is too short', async () => {
    const req = { headers: { get: (key: string) => key === 'authorization' ? 'Bearer short' : null } } as unknown as NextRequest;
    const result = await verifyFirebaseToken(req);
    expect(result).toBeNull();
  });

  it('returns null when token is too long', async () => {
    const longToken = 'a'.repeat(5000);
    const req = { headers: { get: (key: string) => key === 'authorization' ? `Bearer ${longToken}` : null } } as unknown as NextRequest;
    const result = await verifyFirebaseToken(req);
    expect(result).toBeNull();
  });

  it('returns null when fetch returns non-ok response', async () => {
    mockFetch.mockResolvedValue({ ok: false });
    const validToken = 'a'.repeat(200);
    const req = { headers: { get: (key: string) => key === 'authorization' ? `Bearer ${validToken}` : null } } as unknown as NextRequest;
    
    const result = await verifyFirebaseToken(req);
    expect(result).toBeNull();
  });

  it('returns uid when token is valid', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        users: [{ localId: 'uid-123', email: 'test@example.com' }]
      })
    });
    const validToken = 'a'.repeat(200);
    const req = { headers: { get: (key: string) => key === 'authorization' ? `Bearer ${validToken}` : null } } as unknown as NextRequest;
    
    const result = await verifyFirebaseToken(req);
    expect(result).toBe('uid-123');
  });

  it('returns null when users array is empty', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ users: [] })
    });
    const validToken = 'a'.repeat(200);
    const req = { headers: { get: (key: string) => key === 'authorization' ? `Bearer ${validToken}` : null } } as unknown as NextRequest;
    
    const result = await verifyFirebaseToken(req);
    expect(result).toBeNull();
  });

  it('returns null when fetch throws an error', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'));
    const validToken = 'a'.repeat(200);
    const req = { headers: { get: (key: string) => key === 'authorization' ? `Bearer ${validToken}` : null } } as unknown as NextRequest;
    
    const result = await verifyFirebaseToken(req);
    expect(result).toBeNull();
  });
});
