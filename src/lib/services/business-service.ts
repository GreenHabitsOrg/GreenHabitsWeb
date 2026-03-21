import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  addDoc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import type { BusinessProfile } from "@/types/types";

export const businessService = {
  /**
   * Create a new business profile
   */
  async createBusiness(
    ownerId: string,
    businessData: {
      companyName: string;
      companyEmail: string;
      industry: string;
    }
  ): Promise<string> {
    const businessRef = doc(collection(db, "businesses"));

    const newBusiness = {
      ownerId,
      companyName: businessData.companyName,
      companyEmail: businessData.companyEmail,
      industry: businessData.industry || "Other",
      employeeCount: 0,
      subscription: "free",
      aggregateStats: {
        totalCO2Saved: 0,
        co2PerEmployee: 0,
        totalCostSavings: 0,
        monthlyCostSavings: 0,
        totalPointsEarned: 0,
        totalHabitsCompleted: 0,
        activeEmployees: 0,
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      isActive: true,
    };

    await setDoc(businessRef, newBusiness);

    // Link the business owner's user profile
    const userRef = doc(db, "users", ownerId);
    await updateDoc(userRef, {
      businessId: businessRef.id,
      role: "business",
      updatedAt: serverTimestamp(),
    });

    return businessRef.id;
  },

  /**
   * Get business profile
   */
  async getBusinessProfile(
    businessId: string
  ): Promise<BusinessProfile | null> {
    const businessRef = doc(db, "businesses", businessId);
    const snap = await getDoc(businessRef);

    if (snap.exists()) {
      return { id: snap.id, ...snap.data() } as BusinessProfile;
    }
    return null;
  },

  /**
   * Get business by owner ID
   */
  async getBusinessByOwner(
    ownerId: string
  ): Promise<BusinessProfile | null> {
    const q = query(
      collection(db, "businesses"),
      where("ownerId", "==", ownerId)
    );
    const snapshot = await getDocs(q);

    if (snapshot.empty) return null;
    const docSnap = snapshot.docs[0];
    return { id: docSnap.id, ...docSnap.data() } as BusinessProfile;
  },

  /**
   * Add an employee to a business
   */
  async addEmployee(
    businessId: string,
    employeeData: {
      userId: string;
      email: string;
      displayName: string;
    }
  ): Promise<void> {
    // Add to businessEmployees sub-collection
    const employeesRef = collection(
      db,
      "businesses",
      businessId,
      "employees"
    );
    await addDoc(employeesRef, {
      userId: employeeData.userId,
      email: employeeData.email,
      displayName: employeeData.displayName,
      joinedAt: serverTimestamp(),
      isActive: true,
    });

    // Update employee count
    const businessRef = doc(db, "businesses", businessId);
    const snap = await getDoc(businessRef);
    if (snap.exists()) {
      const data = snap.data();
      await updateDoc(businessRef, {
        employeeCount: (data.employeeCount || 0) + 1,
        "aggregateStats.activeEmployees":
          (data.aggregateStats?.activeEmployees || 0) + 1,
        updatedAt: serverTimestamp(),
      });
    }

    // Link the user to the business
    const userRef = doc(db, "users", employeeData.userId);
    await updateDoc(userRef, {
      businessId: businessId,
      role: "employee",
      updatedAt: serverTimestamp(),
    });
  },

  /**
   * Get all employees for a business
   */
  async getBusinessEmployees(
    businessId: string
  ): Promise<
    Array<{
      userId: string;
      email: string;
      displayName: string;
      isActive: boolean;
    }>
  > {
    const employeesRef = collection(
      db,
      "businesses",
      businessId,
      "employees"
    );
    const snapshot = await getDocs(employeesRef);

    const employees: Array<{
      userId: string;
      email: string;
      displayName: string;
      isActive: boolean;
    }> = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      employees.push({
        userId: data.userId,
        email: data.email,
        displayName: data.displayName,
        isActive: data.isActive ?? true,
      });
    });

    return employees;
  },

  /**
   * Get business dashboard aggregate stats
   * Aggregates CO2, costs, savings across all employees for a period
   */
  async getBusinessDashboardStats(
    businessId: string,
    startDate: string,
    endDate: string
  ) {
    // Get all employees
    const employees = await this.getBusinessEmployees(businessId);

    if (employees.length === 0) {
      return {
        totalCO2Saved: 0,
        co2PerEmployee: 0,
        totalCostSavings: 0,
        totalHabitsCompleted: 0,
        employeeBreakdown: [],
      };
    }

    // Optimization: Pre-fetch all tasks once to avoid N*M queries in the loop
    const tasksRef = collection(db, "tasks");
    const tasksSnapshot = await getDocs(tasksRef);
    const taskCache = new Map<string, number>();
    tasksSnapshot.forEach((doc) => {
      taskCache.set(doc.id, doc.data().co2 || 0);
    });

    // Aggregate stats across all employees
    let totalCO2 = 0;
    let totalHabits = 0;
    const employeeBreakdown: Array<{
      userId: string;
      name: string;
      co2Saved: number;
      habitsCompleted: number;
    }> = [];

    // Optimization: Use Promise.all to fetch all employee completions concurrently
    const employeePromises = employees.map(async (emp) => {
      const completionsRef = collection(
        db,
        "users",
        emp.userId,
        "taskCompletions"
      );
      const q = query(
        completionsRef,
        where("date", ">=", startDate),
        where("date", "<=", endDate)
      );
      const snapshot = await getDocs(q);

      let empCO2 = 0;
      const empHabits = snapshot.size;

      // Group by taskId for efficient counting
      const taskCounts = new Map<string, number>();
      snapshot.docs.forEach((d) => {
        const taskId = d.data().taskId as string;
        taskCounts.set(taskId, (taskCounts.get(taskId) || 0) + 1);
      });

      // Calculate CO2 using cached task data
      taskCounts.forEach((count, taskId) => {
        const co2PerCompletion = taskCache.get(taskId) || 0;
        empCO2 += co2PerCompletion * count;
      });

      return {
        userId: emp.userId,
        name: emp.displayName,
        co2Saved: Math.round(empCO2 * 100) / 100,
        habitsCompleted: empHabits,
        empCO2,
        empHabits
      };
    });

    const results = await Promise.all(employeePromises);

    for (const res of results) {
      totalCO2 += res.empCO2;
      totalHabits += res.empHabits;
      employeeBreakdown.push({
        userId: res.userId,
        name: res.name,
        co2Saved: res.co2Saved,
        habitsCompleted: res.habitsCompleted,
      });
    }

    // $50 per ton of CO2 (industry avg for carbon credit pricing)
    const costPerKgCO2 = 0.05;
    const totalCostSavings =
      Math.round(totalCO2 * costPerKgCO2 * 100) / 100;

    return {
      totalCO2Saved: Math.round(totalCO2 * 100) / 100,
      co2PerEmployee:
        employees.length > 0
          ? Math.round((totalCO2 / employees.length) * 100) / 100
          : 0,
      totalCostSavings,
      totalHabitsCompleted: totalHabits,
      employeeBreakdown,
    };
  },

  /**
   * Update business aggregate stats (call after employee completes a task)
   */
  async updateAggregateStats(businessId: string): Promise<void> {
    const today = new Date();
    const firstOfMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-01`;
    const lastDay = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0
    ).getDate();
    const endOfMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${lastDay}`;

    const stats = await this.getBusinessDashboardStats(
      businessId,
      firstOfMonth,
      endOfMonth
    );

    const businessRef = doc(db, "businesses", businessId);
    await updateDoc(businessRef, {
      "aggregateStats.totalCO2Saved": stats.totalCO2Saved,
      "aggregateStats.co2PerEmployee": stats.co2PerEmployee,
      "aggregateStats.monthlyCostSavings": stats.totalCostSavings,
      "aggregateStats.totalHabitsCompleted": stats.totalHabitsCompleted,
      updatedAt: serverTimestamp(),
    });
  },
};
