import "server-only";

import { getAdminDb } from "@/lib/firebase-admin";
import * as admin from "firebase-admin";
import type { UserProfile, UserRole, UserGoal } from "@/types/types";

const { FieldValue } = admin.firestore;

interface CreateUserData {
  email: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
}

/**
 * Server-side user service using Firebase Admin Firestore.
 *
 * All methods here run in API routes / server actions only.
 * Do NOT import this file from client components.
 *
 * For client-side reads (e.g., live dashboard updates), use the client
 * firebase SDK directly in your React components or hooks.
 */
export const userService = {
  /**
   * Create a new user profile in Firestore.
   */
  async createUserProfile(userId: string, userData: CreateUserData): Promise<void> {
    const db = getAdminDb();
    const newProfile = {
      uid: userId,
      email: userData.email || "",
      displayName: userData.displayName || "",
      username: null,
      photoURL: userData.photoURL || null,
      phoneNumber: null,
      bio: null,
      role: userData.role || "user",
      businessId: null,

      stats: {
        totalPoints: 0,
        availablePoints: 0,
        level: 1,
        xp: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: null,
        completedHabits: 0,
        completedToday: 0,
        totalHabitsCreated: 0,
        treesPlanted: 0,
        carbonSaved: 0,
        waterSaved: 0,
        plasticAvoided: 0,
        categoryStats: {
          water: { completed: 0, points: 0 },
          energy: { completed: 0, points: 0 },
          waste: { completed: 0, points: 0 },
          transport: { completed: 0, points: 0 },
        },
      },

      achievements: [],
      rewardsRedeemed: [],
      totalRewardsRedeemed: 0,
      totalPointsSpent: 0,

      settings: {
        notificationsEnabled: true,
        dailyReminder: true,
        reminderTime: "09:00",
        darkMode: false,
        language: "en",
        shareDataForImpact: true,
        workplaceAnonymity: false,
      },

      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      lastLoginAt: FieldValue.serverTimestamp(),
      isActive: true,
      isPremium: false,

      social: {
        friendsCount: 0,
        followersCount: 0,
        followingCount: 0,
        isPublicProfile: true,
      },
    };

    await db.collection("users").doc(userId).set(newProfile);
  },

  /**
   * Get user profile from Firestore.
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const db = getAdminDb();
    const snap = await db.collection("users").doc(userId).get();
    if (!snap.exists) return null;
    return { uid: snap.id, ...snap.data() } as UserProfile;
  },

  /**
   * Update user profile (partial).
   */
  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<void> {
    const db = getAdminDb();
    await db.collection("users").doc(userId).update({
      ...updates,
      updatedAt: FieldValue.serverTimestamp(),
    });
  },

  /**
   * Get user dashboard stats for a period.
   * Aggregates task completions with CO2/points data.
   * Called from the /api/reports/sustainability/pdf route.
   */
  async getUserDashboardStats(userId: string, startDate: string, endDate: string) {
    const db = getAdminDb();

    const snapshot = await db
      .collection("users")
      .doc(userId)
      .collection("taskCompletions")
      .where("date", ">=", startDate)
      .where("date", "<=", endDate)
      .orderBy("date", "desc")
      .get();

    if (snapshot.empty) {
      return { completions: [], totalCO2: 0, totalPoints: 0 };
    }

    // Only fetch catalog docs for legacy completions that lack embedded fields.
    // Modern completions written by the mobile app include co2SavedKg/pointsEarned
    // directly, so we skip the catalog round-trip for them entirely.
    const legacyDocs = snapshot.docs.filter(
      (d) => d.data().co2SavedKg == null || d.data().pointsEarned == null
    );
    const legacyTaskIds = [...new Set(legacyDocs.map((d) => d.data().taskId as string))];

    const tasksData: Record<string, { co2: number; points: number; title: string; category: string }> = {};
    if (legacyTaskIds.length > 0) {
      const refs = legacyTaskIds.map((id) => db.collection("tasks").doc(id));
      const taskSnaps = await db.getAll(...refs);
      for (const snap of taskSnaps) {
        if (snap.exists) {
          const d = snap.data()!;
          tasksData[snap.id] = {
            co2: d.co2 || 0,
            points: d.points || 0,
            title: d.title || "Unknown",
            category: d.category || "general",
          };
        }
      }
    }

    let totalCO2 = 0;
    let totalPoints = 0;
    const completions: Array<{
      date: string;
      taskId: string;
      co2: number;
      points: number;
      title: string;
      category: string;
    }> = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const task = tasksData[data.taskId] ?? { co2: 0, points: 0, title: "Unknown", category: "general" };

      // Prefer fields written at completion time (unified schema); fall back to task catalog
      const co2 = (data.co2SavedKg as number | undefined) ?? task.co2;
      const points = (data.pointsEarned as number | undefined) ?? task.points;
      const category = (data.category as string | undefined) ?? task.category;

      totalCO2 += co2;
      totalPoints += points;
      completions.push({
        date: data.date as string,
        taskId: data.taskId as string,
        co2,
        points,
        title: task.title,
        category,
      });
    });

    return { completions, totalCO2, totalPoints };
  },
};

// ─── User Goals ───────────────────────────────────────────────────────────────
// users/{uid}/goals/{goalId}

export const userGoalService = {
  async getUserGoals(uid: string): Promise<UserGoal[]> {
    const db = getAdminDb();
    const snapshot = await db.collection("users").doc(uid).collection("goals").get();
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as UserGoal));
  },

  async createUserGoal(
    uid: string,
    goal: Omit<UserGoal, "id" | "createdAt" | "updatedAt">
  ): Promise<string> {
    const db = getAdminDb();
    const goalRef = db.collection("users").doc(uid).collection("goals").doc();
    await goalRef.set({
      ...goal,
      progress: 0,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return goalRef.id;
  },

  async updateUserGoal(
    uid: string,
    goalId: string,
    updates: Partial<Omit<UserGoal, "id" | "createdAt">>
  ): Promise<void> {
    const db = getAdminDb();
    await db
      .collection("users")
      .doc(uid)
      .collection("goals")
      .doc(goalId)
      .update({ ...updates, updatedAt: FieldValue.serverTimestamp() });
  },

  async deleteUserGoal(uid: string, goalId: string): Promise<void> {
    const db = getAdminDb();
    await db.collection("users").doc(uid).collection("goals").doc(goalId).delete();
  },

  /**
   * Sync goal progress — recomputes completions in the goal's period window
   * and updates the progress field.
   */
  async syncGoalProgress(uid: string, goalId: string): Promise<void> {
    const db = getAdminDb();
    const goalSnap = await db.collection("users").doc(uid).collection("goals").doc(goalId).get();
    if (!goalSnap.exists) return;

    const goal = goalSnap.data() as UserGoal;
    let query = db
      .collection("users")
      .doc(uid)
      .collection("taskCompletions")
      .where("date", ">=", goal.periodStart)
      .where("date", "<=", goal.periodEnd) as FirebaseFirestore.Query;

    if (goal.category !== undefined) {
      query = query.where("category", "==", goal.category);
    }

    const snap = await query.get();

    // Post-filter by specific taskIds if the goal targets particular tasks
    const count =
      goal.taskIds && goal.taskIds.length > 0
        ? snap.docs.filter((d) => goal.taskIds!.includes(d.data().taskId as string)).length
        : snap.size;

    await goalSnap.ref.update({
      progress: count,
      updatedAt: FieldValue.serverTimestamp(),
    });
  },
};
