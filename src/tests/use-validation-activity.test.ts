import { act, renderHook, waitFor } from '@testing-library/react';

type DocLike = { id: string; data: () => Record<string, unknown> };
type SnapshotHandler = (snap: { docs: DocLike[] }) => void;
type ErrorHandler = (err: unknown) => void;

const unsubscribeMock = jest.fn();
let lastOnNext: SnapshotHandler | null = null;
let lastOnError: ErrorHandler | null = null;

jest.mock('firebase/firestore', () => {
  class FakeTimestamp {
    constructor(private readonly date: Date) {}
    toDate(): Date {
      return this.date;
    }
  }
  return {
    collection: jest.fn(() => 'collection-ref'),
    query: jest.fn((...args: unknown[]) => ({ kind: 'query', args })),
    where: jest.fn((f: string, op: string, v: unknown) => ({ f, op, v })),
    orderBy: jest.fn((f: string, dir: string) => ({ f, dir })),
    limit: jest.fn((n: number) => ({ limit: n })),
    Timestamp: FakeTimestamp,
    onSnapshot: jest.fn(
      (_q: unknown, onNext: SnapshotHandler, onError?: ErrorHandler) => {
        lastOnNext = onNext;
        lastOnError = onError ?? null;
        return unsubscribeMock;
      }
    ),
  };
});

import { Timestamp as MockedTimestamp } from 'firebase/firestore';
const FakeTimestamp = MockedTimestamp as unknown as new (d: Date) => {
  toDate(): Date;
};

jest.mock('@/lib/firebase', () => ({ db: {} }));

import { useValidationActivity } from '@/lib/dashboard/useValidationActivity';

describe('useValidationActivity', () => {
  beforeEach(() => {
    unsubscribeMock.mockClear();
    lastOnNext = null;
    lastOnError = null;
  });

  it('returns empty list when companyId is missing', () => {
    const { result } = renderHook(() => useValidationActivity(null));
    expect(result.current).toEqual({ jobs: [], loading: false, error: null });
  });

  it('maps snapshot docs into ValidationJob entries with converted timestamps', async () => {
    const finalizedAt = new Date('2026-05-20T10:00:00Z');
    const createdAt = new Date('2026-05-19T08:00:00Z');

    const { result } = renderHook(() => useValidationActivity('greenhabits', 5));
    expect(result.current.loading).toBe(true);

    act(() => {
      lastOnNext?.({
        docs: [
          {
            id: 'job-1',
            data: () => ({
              userId: 'u1',
              companyId: 'greenhabits',
              status: 'validated',
              type: 'walking',
              taskDescription: 'Biked to work',
              co2SavedKg: 2.5,
              pointsEarned: 10,
              finalizedAt: new FakeTimestamp(finalizedAt),
              createdAt: new FakeTimestamp(createdAt),
              userDisplayName: 'Alex',
            }),
          },
        ],
      });
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.jobs).toHaveLength(1);
    const job = result.current.jobs[0];
    expect(job.id).toBe('job-1');
    expect(job.companyId).toBe('greenhabits');
    expect(job.userDisplayName).toBe('Alex');
    expect(job.category).toBe('walking');
    expect(job.taskTitle).toBe('Biked to work');
    expect(job.co2SavedKg).toBe(2.5);
    expect(job.finalizedAt).toEqual(finalizedAt);
    expect(job.createdAt).toEqual(createdAt);
  });

  it('defaults pointsEarned to 0 when the job omits it (visual jobs today)', async () => {
    const finalizedAt = new Date('2026-05-21T10:00:00Z');
    const { result } = renderHook(() => useValidationActivity('greenhabits'));

    act(() => {
      lastOnNext?.({
        docs: [
          {
            id: 'job-2',
            data: () => ({
              userId: 'u2',
              companyId: 'greenhabits',
              status: 'validated',
              type: 'visual',
              taskDescription: 'Recycled packaging',
              co2SavedKg: 1.1,
              finalizedAt: new FakeTimestamp(finalizedAt),
              createdAt: new FakeTimestamp(finalizedAt),
            }),
          },
        ],
      });
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.jobs[0].pointsEarned).toBe(0);
  });

  it('surfaces snapshot errors', async () => {
    const { result } = renderHook(() => useValidationActivity('biz-1'));

    act(() => {
      lastOnError?.(new Error('failed-precondition'));
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.jobs).toEqual([]);
  });

  it('calls unsubscribe on unmount', () => {
    const { unmount } = renderHook(() => useValidationActivity('biz-1'));
    unmount();
    expect(unsubscribeMock).toHaveBeenCalledTimes(1);
  });
});
