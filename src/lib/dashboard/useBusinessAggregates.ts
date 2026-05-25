"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { BusinessAggregateStats } from "@/types/types";

interface UseBusinessAggregatesResult {
  stats: BusinessAggregateStats | null;
  loading: boolean;
  error: Error | null;
}

interface InternalState {
  stats: BusinessAggregateStats | null;
  error: Error | null;
  subscribedTo: string | null;
}

const INITIAL: InternalState = { stats: null, error: null, subscribedTo: null };

export function useBusinessAggregates(
  businessId: string | null | undefined
): UseBusinessAggregatesResult {
  const [state, setState] = useState<InternalState>(INITIAL);

  useEffect(() => {
    if (!businessId) return;

    const unsubscribe = onSnapshot(
      doc(db, "businesses", businessId),
      (snapshot) => {
        const data = snapshot.exists() ? snapshot.data() : null;
        const aggregate = (data?.aggregateStats ?? null) as
          | BusinessAggregateStats
          | null;
        setState({ stats: aggregate, error: null, subscribedTo: businessId });
      },
      (err) => {
        setState((prev) => ({
          stats: prev.stats,
          error: err as Error,
          subscribedTo: businessId,
        }));
      }
    );

    return unsubscribe;
  }, [businessId]);

  if (!businessId) {
    return { stats: null, loading: false, error: null };
  }

  return {
    stats: state.stats,
    error: state.error,
    loading: state.subscribedTo !== businessId,
  };
}
