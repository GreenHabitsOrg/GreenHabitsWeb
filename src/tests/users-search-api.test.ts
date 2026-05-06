/**
 * M7: Tests for GET /api/users/search route handler.
 *
 * Strategy:
 * - next/server is mocked following the pattern established in verify-token.test.ts
 *   (the jsdom environment lacks the global Request constructor that next/server
 *   requires, so we provide a minimal stub).
 * - NextResponse.json is a jest.fn() that builds a plain object with { status, json }.
 * - verifyFirebaseToken is mocked at the module boundary.
 * - getAdminDb returns a chainable Firestore mock following project conventions.
 */

// ── next/server mock — must come before any import that transitively touches it ──
jest.mock('next/server', () => ({
  NextRequest: jest.fn(),
  NextResponse: {
    json: jest.fn((body: unknown, init?: { status?: number }) => ({
      status: init?.status ?? 200,
      json: async () => body,
    })),
  },
}));

// ── Other mocks ────────────────────────────────────────────────────────────────

const mockVerifyFirebaseToken = jest.fn();
const mockGet = jest.fn();
const mockSet = jest.fn().mockResolvedValue(undefined);
const mockUpdate = jest.fn().mockResolvedValue(undefined);
const mockDelete = jest.fn().mockResolvedValue(undefined);

jest.mock('@/lib/utils/verify-token', () => ({
  verifyFirebaseToken: (...args: unknown[]) => mockVerifyFirebaseToken(...args),
}));

jest.mock('firebase-admin', () => ({
  firestore: {
    FieldValue: { serverTimestamp: () => 'mock-server-ts' },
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
  chain.delete = mockDelete;
  chain.ref = chain;
  return chain;
}

const mockDb = makeChain();

jest.mock('@/lib/firebase-admin', () => ({
  getAdminDb: () => mockDb,
}));

// ── Imports (after mocks) ──────────────────────────────────────────────────────

import { type NextRequest } from 'next/server';
import { GET } from '@/app/api/users/search/route';

// ── Helpers ────────────────────────────────────────────────────────────────────

/**
 * Build a minimal NextRequest-shaped object that the route handler can use.
 * The route only reads req.url (for searchParams) via verifyFirebaseToken (mocked)
 * and new URL(req.url).
 */
function makeRequest(params: Record<string, string> = {}): NextRequest {
  const url = new URL('http://localhost/api/users/search');
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return {
    url: url.toString(),
    headers: { get: () => null },
  } as unknown as NextRequest;
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('GET /api/users/search', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (mockDb.collection as jest.Mock).mockReturnValue(mockDb);
    (mockDb.doc as jest.Mock).mockReturnValue(mockDb);
    (mockDb.where as jest.Mock).mockReturnValue(mockDb);
    (mockDb.orderBy as jest.Mock).mockReturnValue(mockDb);
    (mockDb.limit as jest.Mock).mockReturnValue(mockDb);

    // Restore NextResponse.json to a clean mock after clearAllMocks resets it
    const { NextResponse } = jest.requireMock('next/server');
    NextResponse.json.mockImplementation(
      (body: unknown, init?: { status?: number }) => ({
        status: init?.status ?? 200,
        json: async () => body,
      })
    );
  });

  it('returns 401 when verifyFirebaseToken returns null', async () => {
    mockVerifyFirebaseToken.mockResolvedValue(null);

    const res = await GET(makeRequest({ displayName: 'Alice' }));

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body).toEqual({ error: 'Unauthorized' });
  });

  it('returns 400 when displayName query param is missing', async () => {
    mockVerifyFirebaseToken.mockResolvedValue('uid-caller');

    const res = await GET(makeRequest()); // no displayName

    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body).toEqual({ error: 'displayName query parameter is required' });
  });

  it('returns { user: null } when Firestore snapshot is empty', async () => {
    mockVerifyFirebaseToken.mockResolvedValue('uid-caller');
    mockGet.mockResolvedValue({ empty: true, docs: [] });

    const res = await GET(makeRequest({ displayName: 'Ghost' }));

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ user: null });
  });

  it('returns uid, displayName, and businessId — no email or other fields', async () => {
    mockVerifyFirebaseToken.mockResolvedValue('uid-caller');
    mockGet.mockResolvedValue({
      empty: false,
      docs: [
        {
          id: 'found-uid',
          data: () => ({
            displayName: 'Alice',
            email: 'alice@example.com', // must NOT appear in response
            businessId: 'biz-123',
            role: 'user',             // must NOT appear in response
          }),
        },
      ],
    });

    const res = await GET(makeRequest({ displayName: 'Alice' }));

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({
      user: {
        uid: 'found-uid',
        displayName: 'Alice',
        businessId: 'biz-123',
      },
    });
    expect(body.user).not.toHaveProperty('email');
    expect(body.user).not.toHaveProperty('role');
  });

  it('calls limit(1) on the Firestore chain', async () => {
    mockVerifyFirebaseToken.mockResolvedValue('uid-caller');
    mockGet.mockResolvedValue({ empty: true, docs: [] });

    await GET(makeRequest({ displayName: 'Alice' }));

    expect(mockDb.limit as jest.Mock).toHaveBeenCalledWith(1);
  });

  it('returns businessId: null when data.businessId is undefined', async () => {
    mockVerifyFirebaseToken.mockResolvedValue('uid-caller');
    mockGet.mockResolvedValue({
      empty: false,
      docs: [
        {
          id: 'found-uid-2',
          data: () => ({
            displayName: 'Bob',
            // businessId intentionally absent → should default to null
          }),
        },
      ],
    });

    const res = await GET(makeRequest({ displayName: 'Bob' }));

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.user.businessId).toBeNull();
  });
});
