/**
 * H-C: Tests for the FCM token registration logic inside AuthProvider.
 *
 * Strategy:
 * - onAuthChange is captured synchronously so we can trigger login/logout in tests.
 * - onSnapshot immediately calls its success callback (profile load is synchronous).
 * - getFCMToken and setDoc are jest.fn() so we can assert call counts/args.
 * - Notification.permission is controlled per-test via Object.defineProperty.
 */
import React from 'react';
import { render, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/lib/context/auth-context';

// ── Mocks ──────────────────────────────────────────────────────────────────────

const mockGetFCMToken = jest.fn();
const mockSetDoc = jest.fn().mockResolvedValue(undefined);
const mockDoc = jest.fn((...args: unknown[]) => `mock-doc-ref:${args.join('/')}`);

let mockOnAuthChangeCb: ((user: unknown) => void) | null = null;

jest.mock('@/lib/services/auth-service', () => ({
  onAuthChange: (cb: (user: unknown) => void) => {
    mockOnAuthChangeCb = cb;
    return jest.fn(); // unsubscribe no-op
  },
}));

jest.mock('@/lib/firebase', () => ({ db: {} }));

jest.mock('@/lib/firebase-messaging', () => ({
  getFCMToken: (...args: unknown[]) => mockGetFCMToken(...args),
}));

jest.mock('firebase/firestore', () => ({
  doc: (...args: unknown[]) => mockDoc(...args),
  onSnapshot: (_ref: unknown, successCb: (snap: unknown) => void) => {
    // Immediately resolve with a fake user profile snapshot
    successCb({ exists: () => true, id: 'uid1', data: () => ({ role: 'user', displayName: 'Test User' }) });
    return jest.fn(); // unsubscribe no-op
  },
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  serverTimestamp: jest.fn(() => 'mock-ts'),
}));

// ── Helpers ────────────────────────────────────────────────────────────────────

function simulateLogin(uid: string) {
  act(() => {
    mockOnAuthChangeCb?.({ uid, email: 'test@test.com' });
  });
}

function simulateLogout() {
  act(() => {
    mockOnAuthChangeCb?.(null);
  });
}

function TestConsumer() {
  const { loading } = useAuth();
  return <div data-testid="status">{loading ? 'loading' : 'ready'}</div>;
}

function renderProvider() {
  return render(
    <AuthProvider>
      <TestConsumer />
    </AuthProvider>
  );
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('AuthProvider — FCM token registration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnAuthChangeCb = null;
    // Default: permission not granted
    Object.defineProperty(window, 'Notification', {
      value: { permission: 'default' },
      writable: true,
      configurable: true,
    });
  });

  it('does NOT call getFCMToken when Notification.permission is not "granted"', async () => {
    // Notification.permission = 'default' (set in beforeEach)
    renderProvider();
    simulateLogin('uid1');

    await waitFor(() => {
      expect(mockGetFCMToken).not.toHaveBeenCalled();
    });
  });

  it('DOES call getFCMToken when Notification.permission is "granted" and user logs in', async () => {
    Object.defineProperty(window, 'Notification', {
      value: { permission: 'granted' },
      writable: true,
      configurable: true,
    });
    mockGetFCMToken.mockResolvedValue(null); // token value doesn't matter for this test

    renderProvider();
    simulateLogin('uid2');

    await waitFor(() => {
      expect(mockGetFCMToken).toHaveBeenCalledTimes(1);
    });
  });

  it('calls setDoc with token, platform, and updatedAt when getFCMToken returns a token', async () => {
    Object.defineProperty(window, 'Notification', {
      value: { permission: 'granted' },
      writable: true,
      configurable: true,
    });
    mockGetFCMToken.mockResolvedValue('fcm-token-abc');

    renderProvider();
    simulateLogin('uid3');

    await waitFor(() => {
      expect(mockSetDoc).toHaveBeenCalledTimes(1);
    });

    expect(mockSetDoc).toHaveBeenCalledWith(
      expect.anything(), // the doc ref
      { token: 'fcm-token-abc', platform: 'web', updatedAt: 'mock-ts' },
      { merge: true }
    );
  });

  it('does NOT call setDoc when getFCMToken returns null', async () => {
    Object.defineProperty(window, 'Notification', {
      value: { permission: 'granted' },
      writable: true,
      configurable: true,
    });
    mockGetFCMToken.mockResolvedValue(null);

    renderProvider();
    simulateLogin('uid4');

    await waitFor(() => {
      expect(mockGetFCMToken).toHaveBeenCalledTimes(1);
    });

    expect(mockSetDoc).not.toHaveBeenCalled();
  });

  it('calls getFCMToken again when user logs out then back in with the same uid', async () => {
    Object.defineProperty(window, 'Notification', {
      value: { permission: 'granted' },
      writable: true,
      configurable: true,
    });
    mockGetFCMToken.mockResolvedValue('fcm-token-xyz');

    renderProvider();

    // First login
    simulateLogin('uid5');
    await waitFor(() => expect(mockGetFCMToken).toHaveBeenCalledTimes(1));

    // Logout
    simulateLogout();

    // Login again with same uid — the uid dependency in useEffect fires again
    simulateLogin('uid5');
    await waitFor(() => expect(mockGetFCMToken).toHaveBeenCalledTimes(2));
  });
});
