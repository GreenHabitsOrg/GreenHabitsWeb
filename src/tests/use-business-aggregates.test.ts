import { act, renderHook, waitFor } from '@testing-library/react';
import type { BusinessAggregateStats } from '@/types/types';

type SnapshotHandler = (snap: {
  exists: () => boolean;
  data: () => Record<string, unknown> | undefined;
}) => void;
type ErrorHandler = (err: unknown) => void;

const unsubscribeMock = jest.fn();
let lastOnNext: SnapshotHandler | null = null;
let lastOnError: ErrorHandler | null = null;

jest.mock('firebase/firestore', () => ({
  doc: jest.fn((_db: unknown, path: string, id: string) => `doc:${path}/${id}`),
  onSnapshot: jest.fn(
    (_ref: unknown, onNext: SnapshotHandler, onError?: ErrorHandler) => {
      lastOnNext = onNext;
      lastOnError = onError ?? null;
      return unsubscribeMock;
    }
  ),
}));

jest.mock('@/lib/firebase', () => ({ db: {} }));

import { useBusinessAggregates } from '@/lib/dashboard/useBusinessAggregates';

const aggregate: BusinessAggregateStats = {
  totalCO2Saved: 123,
  co2PerEmployee: 12,
  totalCostSavings: 50,
  monthlyCostSavings: 10,
  totalPointsEarned: 999,
  totalHabitsCompleted: 17,
  activeEmployees: 4,
};

describe('useBusinessAggregates', () => {
  beforeEach(() => {
    unsubscribeMock.mockClear();
    lastOnNext = null;
    lastOnError = null;
  });

  it('returns idle state when businessId is missing', () => {
    const { result } = renderHook(() => useBusinessAggregates(null));
    expect(result.current).toEqual({ stats: null, loading: false, error: null });
  });

  it('populates stats from snapshot.data().aggregateStats', async () => {
    const { result } = renderHook(() => useBusinessAggregates('biz-1'));
    expect(result.current.loading).toBe(true);

    act(() => {
      lastOnNext?.({
        exists: () => true,
        data: () => ({ aggregateStats: aggregate }),
      });
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.stats).toEqual(aggregate);
    expect(result.current.error).toBeNull();
  });

  it('surfaces snapshot errors', async () => {
    const { result } = renderHook(() => useBusinessAggregates('biz-1'));

    act(() => {
      lastOnError?.(new Error('permission-denied'));
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.stats).toBeNull();
  });

  it('calls unsubscribe on unmount', () => {
    const { unmount } = renderHook(() => useBusinessAggregates('biz-1'));
    unmount();
    expect(unsubscribeMock).toHaveBeenCalledTimes(1);
  });
});
