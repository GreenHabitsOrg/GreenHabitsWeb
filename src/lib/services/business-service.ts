import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import type { BusinessProfile } from "@/types/types";

export const businessService = {
  /**
   * Create a new business profile.
   * Doc ID == ownerId (Firebase Auth UID), so no separate ownerId field is stored.
   */
  async createBusiness(
    ownerId: string,
    businessData: {
      companyName: string;
      companyEmail: string;
      industry: string;
      displayName?: string;
    }
  ): Promise<string> {
    // Use ownerId as the doc ID so businesses/{uid} is the canonical path.
    const businessRef = doc(db, "businesses", ownerId);

    const newBusiness = {
      companyName: businessData.companyName,
      companyEmail: businessData.companyEmail,
      displayName: businessData.displayName ?? "",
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

    // No users/{uid} doc is created or updated for business accounts.
    // The businessId IS the ownerId (doc ID == Firebase Auth UID).
    return ownerId;
  },

  /**
   * Get business profile by businessId (which equals the owner's Firebase Auth UID).
   */
  async getBusinessProfile(
    businessId: string
  ): Promise<BusinessProfile | null> {
    const businessRef = doc(db, "businesses", businessId);
    const snap = await getDoc(businessRef);

    if (snap.exists()) {
      return { uid: snap.id, ...snap.data() } as BusinessProfile;
    }
    return null;
  },

  /**
   * Get business by owner ID.
   * Under the new architecture, businesses/{ownerId} is the canonical doc, so this
   * is a direct getDoc rather than a query on the ownerId field.
   */
  async getBusinessByOwner(
    ownerId: string
  ): Promise<BusinessProfile | null> {
    const snap = await getDoc(doc(db, "businesses", ownerId));
    if (!snap.exists()) return null;
    return { uid: snap.id, ...snap.data() } as BusinessProfile;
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
    const memberRef = doc(db, "businesses", businessId, "members", employeeData.userId);
    await setDoc(memberRef, {
      uid: employeeData.userId,
      email: employeeData.email,
      displayName: employeeData.displayName,
      role: "employee",
      status: "active",
      joinedAt: serverTimestamp(),
    }, { merge: true });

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

    // User profile linking (businessId + role) is handled server-side by
    // invite-service.ts when the invite is accepted. Do not write it here.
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
    const membersRef = collection(db, "businesses", businessId, "members");
    const snapshot = await getDocs(membersRef);

    const employees: Array<{
      userId: string;
      email: string;
      displayName: string;
      isActive: boolean;
    }> = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.status === "active" || data.status == null) {
        employees.push({
          userId: docSnap.id,
          email: data.email ?? "",
          displayName: data.displayName ?? docSnap.id,
          isActive: data.status !== "inactive",
        });
      }
    });

    return employees;
  },

};
// getBusinessDashboardStats and updateAggregateStats have been removed.
// Cross-user data aggregation is done server-side via the Admin SDK in
// aggregation-service.ts, accessed through /api/workplace/overview.
