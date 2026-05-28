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

// Subscribes to the company's denormalized aggregate totals
// (companies/{companyId}.aggregateStats), incremented by the Python Cloud
// Function on each validated job. companyId is the canonical org key shared
// with the validation pipeline.
export function useBusinessAggregates(
  companyId: string | null | undefined
): UseBusinessAggregatesResult {
  const [state, setState] = useState<InternalState>(INITIAL);

  useEffect(() => {
    if (!companyId) return;

    const unsubscribe = onSnapshot(
      doc(db, "companies", companyId),
      (snapshot) => {
        const data = snapshot.exists() ? snapshot.data() : null;
        const aggregate = (data?.aggregateStats ?? null) as
          | BusinessAggregateStats
          | null;
        setState({ stats: aggregate, error: null, subscribedTo: companyId });
      },
      (err) => {
        setState((prev) => ({
          stats: prev.stats,
          error: err as Error,
          subscribedTo: companyId,
        }));
      }
    );

    return unsubscribe;
  }, [companyId]);

  if (!companyId) {
    return { stats: null, loading: false, error: null };
  }

  return {
    stats: state.stats,
    error: state.error,
    loading: state.subscribedTo !== companyId,
  };
}
