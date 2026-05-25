"use client";

import { useEffect, useState } from "react";
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { ValidationJob, ValidationJobStatus } from "@/types/types";

interface UseValidationActivityResult {
  jobs: ValidationJob[];
  loading: boolean;
  error: Error | null;
}

interface InternalState {
  jobs: ValidationJob[];
  error: Error | null;
  subscribedTo: string | null;
}

const INITIAL: InternalState = { jobs: [], error: null, subscribedTo: null };

const toDate = (value: unknown): Date | null => {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (value instanceof Timestamp) return value.toDate();
  if (typeof value === "object" && value !== null && "toDate" in value) {
    const maybe = value as { toDate: () => Date };
    if (typeof maybe.toDate === "function") return maybe.toDate();
  }
  return null;
};

export function useValidationActivity(
  businessId: string | null | undefined,
  max: number = 10
): UseValidationActivityResult {
  const [state, setState] = useState<InternalState>(INITIAL);

  useEffect(() => {
    if (!businessId) return;

    const q = query(
      collection(db, "validation_jobs"),
      where("businessId", "==", businessId),
      where("status", "==", "validated"),
      orderBy("validatedAt", "desc"),
      limit(max)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: ValidationJob[] = snapshot.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            userId: (data.userId as string) ?? "",
            businessId: (data.businessId as string | null) ?? null,
            status: (data.status as ValidationJobStatus) ?? "validated",
            category: (data.category as string) ?? "",
            taskTitle: data.taskTitle as string | undefined,
            co2SavedKg: (data.co2SavedKg as number) ?? 0,
            pointsEarned: (data.pointsEarned as number) ?? 0,
            validatedAt: toDate(data.validatedAt),
            createdAt: toDate(data.createdAt) ?? new Date(0),
            userDisplayName: data.userDisplayName as string | undefined,
          };
        });
        setState({ jobs: next, error: null, subscribedTo: businessId });
      },
      (err) => {
        setState((prev) => ({
          jobs: prev.jobs,
          error: err as Error,
          subscribedTo: businessId,
        }));
      }
    );

    return unsubscribe;
  }, [businessId, max]);

  if (!businessId) {
    return { jobs: [], loading: false, error: null };
  }

  return {
    jobs: state.jobs,
    error: state.error,
    loading: state.subscribedTo !== businessId,
  };
}
