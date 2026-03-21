import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  query,
  where,
  orderBy,
  getDocs,
} from "firebase/firestore";
import { db } from "../firebase";
import type { UserProfile, UserRole } from "@/types/types";

interface CreateUserData {
  email: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
}

export const userService = {
  /**
   * Create a new user profile in Firestore
   */
  async createUserProfile(
    userId: string,
    userData: CreateUserData
  ): Promise<void> {
    const userRef = doc(db, "users", userId);

    const newProfile = {
      uid: userId,
      email: userData.email || "",
      displayName: userData.displayName || "",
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

    await setDoc(userRef, newProfile);
  },

  /**
   * Get user profile from Firestore
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      return { uid: userSnap.id, ...userSnap.data() } as UserProfile;
    }
    return null;
  },

  /**
   * Update user profile (partial)
   */
  async updateUserProfile(
    userId: string,
    updates: Partial<UserProfile>
  ): Promise<void> {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  /**
   * Get user dashboard stats for a period
   * Aggregates task completions with CO2/points data
   */
  async getUserDashboardStats(
    userId: string,
    startDate: string,
    endDate: string
  ) {
    const completionsRef = collection(
      db,
      "users",
      userId,
      "taskCompletions"
    );
    const q = query(
      completionsRef,
      where("date", ">=", startDate),
      where("date", "<=", endDate),
      orderBy("date", "desc")
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return { completions: [], totalCO2: 0, totalPoints: 0 };
    }

    // Get unique task IDs
    const taskIds = [
      ...new Set(snapshot.docs.map((d) => d.data().taskId as string)),
    ];

    // Fetch task data
    const tasksData: Record<string, { co2: number; points: number; title: string; category: string }> = {};
    await Promise.all(
      taskIds.map(async (taskId) => {
        const taskRef = doc(db, "tasks", taskId);
        const taskSnap = await getDoc(taskRef);
        if (taskSnap.exists()) {
          const data = taskSnap.data();
          tasksData[taskId] = {
            co2: data.co2 || 0,
            points: data.points || 0,
            title: data.title || "Unknown",
            category: data.category || "general",
          };
        }
      })
    );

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
      const task = tasksData[data.taskId] || {
        co2: 0,
        points: 0,
        title: "Unknown",
        category: "general",
      };
      totalCO2 += task.co2;
      totalPoints += task.points;
      completions.push({
        date: data.date,
        taskId: data.taskId,
        co2: task.co2,
        points: task.points,
        title: task.title,
        category: task.category,
      });
    });

    return { completions, totalCO2, totalPoints };
  },
};
