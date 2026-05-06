"use client";

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// Shape that matches the actual Firestore document in users/{uid}/taskCompletions.
// Kept separate from the app-level TaskCompletion type (which uses `points`/`co2`)
// because the subcollection uses different field names written by the mobile app.
export interface FirestoreTaskCompletion {
  id: string;
  date: string;
  taskId: string;
  co2SavedKg: number;
  pointsEarned: number;
  category: string;
  status: string;
  source: string;
  [key: string]: unknown;
}

interface UseTaskCompletionsResult {
  completions: FirestoreTaskCompletion[];
  loading: boolean;
  error: Error | null;
}

/**
 * Streams `users/{uid}/taskCompletions` documents in the given date range.
 *
 * - Attaches a single onSnapshot listener that re-fires whenever Firestore
 *   pushes a change, so the dashboard activity grid stays live.
 * - Re-subscribes automatically when uid/startDate/endDate change.
 * - Returns completions sorted by date descending (most recent first).
 * - On error, falls back to an empty array so the dashboard doesn't break
 *   (e.g. when Firestore rules block the read for the current auth state).
 */
export function useTaskCompletions(
  uid: string | null | undefined,
  startDate: string, // YYYY-MM-DD
  endDate: string,   // YYYY-MM-DD
): UseTaskCompletionsResult {
  const [completions, setCompletions] = useState<FirestoreTaskCompletion[]>([]);
  const [loading, setLoading] = useState(() => !!uid);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!uid) return;

    // Firestore query: subcollection filtered by date range.
    // `orderBy("date")` is required alongside the range filters and lets
    // Firestore use a single composite index (date ASC).  We reverse the
    // result in JS to give callers a descending list without a second index.
    const completionsRef = collection(db, "users", uid, "taskCompletions");
    const q = query(
      completionsRef,
      where("date", ">=", startDate),
      where("date", "<=", endDate),
      orderBy("date", "asc"),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: FirestoreTaskCompletion[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            date: (data.date as string) ?? "",
            taskId: (data.taskId as string) ?? "",
            co2SavedKg: (data.co2SavedKg as number) ?? 0,
            pointsEarned: (data.pointsEarned as number) ?? 0,
            category: (data.category as string) ?? "",
            status: (data.status as string) ?? "",
            source: (data.source as string) ?? "",
          };
        });

        // Reverse so callers receive newest-first without needing a DESC index.
        setCompletions(docs.reverse());
        setError(null);
        setLoading(false);
      },
      (_err) => {
        // Silent fail — keep whatever completions we had and clear loading.
        setError(_err);
        setLoading(false);
        // Intentional: do not clear completions on transient errors so the UI
        // doesn't flash empty while rules are temporarily unavailable.
      },
    );

    return () => {
      unsubscribe();
    };
  }, [uid, startDate, endDate]);

  return {
    completions: uid ? completions : [],
    loading: uid ? loading : false,
    error: uid ? error : null,
  };
}
