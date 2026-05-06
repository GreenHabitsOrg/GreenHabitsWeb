/**
 * H7: Tests for the useValidationJobs hook.
 *
 * Strategy:
 * - Mock firebase/firestore at module boundary so onSnapshot is fully controllable.
 * - Verify both the safe empty-state path (null/undefined uid) and the
 *   live-subscription path (uid provided).
 * - Cleanup (unsubscribe) is verified via the mockUnsubscribe sentinel.
 */
import { renderHook, act } from '@testing-library/react';
import { useValidationJobs } from '@/lib/hooks/useValidationJobs';

// ── Mocks ──────────────────────────────────────────────────────────────────────

const mockUnsubscribe = jest.fn();
const mockOnSnapshot = jest.fn();
const mockQuery = jest.fn(() => 'mock-query');
const mockCollection = jest.fn(() => 'mock-collection');
const mockWhere = jest.fn(() => 'mock-where');

jest.mock('@/lib/firebase', () => ({ db: {} }));

jest.mock('firebase/firestore', () => ({
  collection: (...args: unknown[]) => mockCollection(...args),
  onSnapshot: (...args: unknown[]) => mockOnSnapshot(...args),
  query: (...args: unknown[]) => mockQuery(...args),
  where: (...args: unknown[]) => mockWhere(...args),
}));

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('useValidationJobs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default: onSnapshot returns unsubscribe without calling callbacks,
    // individual tests override this as needed.
    mockOnSnapshot.mockReturnValue(mockUnsubscribe);
  });

  it('returns safe empty state immediately when uid is null', () => {
    const { result } = renderHook(() => useValidationJobs(null));

    expect(result.current.jobs).toEqual([]);
    expect(result.current.hasActiveJobs).toBe(false);
    expect(result.current.loading).toBe(false);
    expect(mockOnSnapshot).not.toHaveBeenCalled();
  });

  it('returns safe empty state immediately when uid is undefined', () => {
    const { result } = renderHook(() => useValidationJobs(undefined));

    expect(result.current.jobs).toEqual([]);
    expect(result.current.hasActiveJobs).toBe(false);
    expect(result.current.loading).toBe(false);
    expect(mockOnSnapshot).not.toHaveBeenCalled();
  });

  it('calls onSnapshot once after mount when uid is provided', () => {
    renderHook(() => useValidationJobs('user-abc'));

    expect(mockOnSnapshot).toHaveBeenCalledTimes(1);
  });

  it('maps snapshot docs to ValidationJob objects and sets hasActiveJobs=true', () => {
    // onSnapshot immediately fires the success callback with two in-flight jobs
    mockOnSnapshot.mockImplementation((_q: unknown, successCb: (snap: unknown) => void) => {
      successCb({
        docs: [
          { id: 'job1', data: () => ({ status: 'pending' }) },
          { id: 'job2', data: () => ({ status: 'processing' }) },
        ],
      });
      return mockUnsubscribe;
    });

    const { result } = renderHook(() => useValidationJobs('user-abc'));

    expect(result.current.jobs).toHaveLength(2);
    expect(result.current.jobs[0]).toEqual({ id: 'job1', status: 'pending' });
    expect(result.current.jobs[1]).toEqual({ id: 'job2', status: 'processing' });
    expect(result.current.hasActiveJobs).toBe(true);
    expect(result.current.loading).toBe(false);
  });

  it('sets hasActiveJobs=false and loading=false when snapshot is empty', () => {
    mockOnSnapshot.mockImplementation((_q: unknown, successCb: (snap: unknown) => void) => {
      successCb({ docs: [] });
      return mockUnsubscribe;
    });

    const { result } = renderHook(() => useValidationJobs('user-abc'));

    expect(result.current.jobs).toEqual([]);
    expect(result.current.hasActiveJobs).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  it('calls the unsubscribe function when the component unmounts', () => {
    const { unmount } = renderHook(() => useValidationJobs('user-abc'));

    unmount();

    expect(mockUnsubscribe).toHaveBeenCalledTimes(1);
  });

  it('returns safe empty state after uid changes from a value to null', () => {
    // Start with a uid so a subscription is opened
    mockOnSnapshot.mockImplementation((_q: unknown, successCb: (snap: unknown) => void) => {
      successCb({ docs: [{ id: 'job1', data: () => ({ status: 'pending' }) }] });
      return mockUnsubscribe;
    });

    const { result, rerender } = renderHook(
      ({ uid }: { uid: string | null }) => useValidationJobs(uid),
      { initialProps: { uid: 'user-abc' } }
    );

    // Subscription is live
    expect(result.current.hasActiveJobs).toBe(true);

    // uid becomes null — hook should return safe empty state
    act(() => {
      rerender({ uid: null });
    });

    expect(result.current.jobs).toEqual([]);
    expect(result.current.hasActiveJobs).toBe(false);
    expect(result.current.loading).toBe(false);
  });
});
