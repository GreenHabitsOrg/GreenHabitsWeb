import { db } from "@/lib/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import type { UserGoal, UserProfile, UserRole } from "@/types/types";

interface CreateUserData {
  email: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
}

export const userService = {
  async createUserProfile(userId: string, userData: CreateUserData): Promise<void> {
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
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      isActive: true,
      isPremium: false,
      social: {
        friendsCount: 0,
        followersCount: 0,
        followingCount: 0,
        isPublicProfile: true,
      },
    };

    await setDoc(doc(db, "users", userId), newProfile);
  },

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const snap = await getDoc(doc(db, "users", userId));
    if (!snap.exists()) return null;
    return { uid: snap.id, ...snap.data() } as UserProfile;
  },

  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<void> {
    await updateDoc(doc(db, "users", userId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  async getUserDashboardStats(userId: string, startDate: string, endDate: string) {
    const completionsQuery = query(
      collection(db, "users", userId, "taskCompletions"),
      where("date", ">=", startDate),
      where("date", "<=", endDate),
      orderBy("date", "desc")
    );

    const snapshot = await getDocs(completionsQuery);
    if (snapshot.empty) {
      return { completions: [], totalCO2: 0, totalPoints: 0 };
    }

    // Only fetch catalog docs for legacy completions lacking embedded fields.
    const legacyDocs = snapshot.docs.filter(
      (docSnap) => docSnap.data().co2SavedKg == null || docSnap.data().pointsEarned == null
    );
    const legacyTaskIds = [
      ...new Set(legacyDocs.map((docSnap) => docSnap.data().taskId as string)),
    ];

    const tasksData: Record<string, { co2: number; points: number; title: string; category: string }> = {};
    if (legacyTaskIds.length > 0) {
      // Client SDK `in` clause is capped at 30; split into chunks.
      const chunks: string[][] = [];
      for (let i = 0; i < legacyTaskIds.length; i += 30) {
        chunks.push(legacyTaskIds.slice(i, i + 30));
      }
      await Promise.all(
        chunks.map(async (chunk) => {
          const snap = await getDocs(
            query(collection(db, "tasks"), where(documentId(), "in", chunk))
          );
          snap.forEach((docSnap) => {
            const d = docSnap.data();
            tasksData[docSnap.id] = {
              co2: d.co2 || 0,
              points: d.points || 0,
              title: d.title || "Unknown",
              category: d.category || "general",
            };
          });
        })
      );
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

export const userGoalService = {
  async getUserGoals(uid: string): Promise<UserGoal[]> {
    const snapshot = await getDocs(collection(db, "users", uid, "goals"));
    return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() } as UserGoal));
  },

  async createUserGoal(
    uid: string,
    goal: Omit<UserGoal, "id" | "createdAt" | "updatedAt">
  ): Promise<string> {
    const goalRef = await addDoc(collection(db, "users", uid, "goals"), {
      ...goal,
      progress: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return goalRef.id;
  },

  async updateUserGoal(
    uid: string,
    goalId: string,
    updates: Partial<Omit<UserGoal, "id" | "createdAt">>
  ): Promise<void> {
    await updateDoc(doc(db, "users", uid, "goals", goalId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  async deleteUserGoal(uid: string, goalId: string): Promise<void> {
    await deleteDoc(doc(db, "users", uid, "goals", goalId));
  },

  async syncGoalProgress(uid: string, goalId: string): Promise<void> {
    const goalRef = doc(db, "users", uid, "goals", goalId);
    const goalSnap = await getDoc(goalRef);
    if (!goalSnap.exists()) return;

    const goal = goalSnap.data() as UserGoal;
    let completionsQuery = query(
      collection(db, "users", uid, "taskCompletions"),
      where("date", ">=", goal.periodStart),
      where("date", "<=", goal.periodEnd)
    );

    if (goal.category !== undefined) {
      completionsQuery = query(completionsQuery, where("category", "==", goal.category));
    }

    const snap = await getDocs(completionsQuery);

    // Post-filter by specific taskIds if the goal targets particular tasks
    const count =
      goal.taskIds && goal.taskIds.length > 0
        ? snap.docs.filter((d) => goal.taskIds!.includes(d.data().taskId as string)).length
        : snap.size;

    await updateDoc(goalRef, {
      progress: count,
      updatedAt: serverTimestamp(),
    });
  },
};
