"use client";

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface ValidationJob {
  id: string;
  status: string;
}

interface UseValidationJobsResult {
  jobs: ValidationJob[];
  hasActiveJobs: boolean;
  loading: boolean;
}

/**
 * Streams `validation_jobs` documents that belong to `uid` and are still
 * in-flight (status == "pending" | "processing").
 *
 * - Returns `hasActiveJobs: true` whenever at least one in-flight job exists,
 *   which the dashboard uses to show the "Validation in progress" banner.
 * - If uid is null/undefined the hook returns the safe empty state immediately
 *   without opening any Firestore connection.
 */
export function useValidationJobs(
  uid: string | null | undefined,
): UseValidationJobsResult {
  const [jobs, setJobs] = useState<ValidationJob[]>([]);
  const [loading, setLoading] = useState(() => !!uid);

  useEffect(() => {
    if (!uid) return;

    // Two-field filter: userId equality + status membership.
    // The "in" operator accepts up to 30 values in Firestore v9+.
    const jobsRef = collection(db, "validation_jobs");
    const q = query(
      jobsRef,
      where("userId", "==", uid),
      where("status", "in", ["pending", "processing"]),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: ValidationJob[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          status: (doc.data().status as string) ?? "",
        }));
        setJobs(docs);
        setLoading(false);
      },
      () => {
        // Silent fail — treat as no active jobs so the banner doesn't get
        // stuck open if the rules prevent reads.
        setJobs([]);
        setLoading(false);
      },
    );

    return () => {
      unsubscribe();
    };
  }, [uid]);

  return {
    jobs: uid ? jobs : [],
    hasActiveJobs: uid ? jobs.length > 0 : false,
    loading: uid ? loading : false,
  };
}
