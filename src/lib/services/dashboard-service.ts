import { auth } from "../firebase";
import { userService } from "./user-client-service";
import {
  getFirstOfMonth,
  getEndOfMonth,
  getPrevMonthStart,
  getPrevMonthEnd,
} from "../utils/date-helpers";
import type {
  UserRole,
  DashboardMetrics,
  EmployeeCO2Entry,
  MonthlyTrend,
  WorkplaceOverviewData,
} from "@/types/types";

// Cost per kg CO2 saved (industry average carbon credit price)
const COST_PER_KG_CO2 = 0.05;

/**
 * Fetch business stats from the Admin SDK API route.
 * Under the new architecture, businessId == owner's Firebase Auth UID, so
 * callers that previously received businessId from userProfile.businessId should
 * fall back to the user's own uid when businessId is null/undefined.
 */
async function fetchBusinessOverview(
  businessId: string
): Promise<WorkplaceOverviewData | null> {
  try {
    const idToken = await auth.currentUser?.getIdToken();
    if (!idToken) return null;

    const res = await fetch(
      `/api/workplace/overview?businessId=${encodeURIComponent(businessId)}`,
      { headers: { Authorization: `Bearer ${idToken}` } }
    );
    if (!res.ok) return null;
    return (await res.json()) as WorkplaceOverviewData;
  } catch {
    return null;
  }
}

export const dashboardService = {
  /**
   * Get overview metrics for the dashboard.
   *
   * For business owners: businessId may be null (their uid IS the businessId).
   * Pass entityId (user uid) as the fallback — businesses/{uid} is the canonical path.
   */
  async getOverviewMetrics(
    entityId: string,
    role: UserRole,
    businessId?: string | null
  ): Promise<DashboardMetrics> {
    const startDate = getFirstOfMonth();
    const endDate = getEndOfMonth();
    const prevStart = getPrevMonthStart();
    const prevEnd = getPrevMonthEnd();

    if (role === "business") {
      // businessId == owner uid under new arch; fall back to entityId if not provided.
      const resolvedBusinessId = businessId ?? entityId;

      const [currentOverview, prevOverview] = await Promise.all([
        fetchBusinessOverview(resolvedBusinessId),
        fetchBusinessOverview(resolvedBusinessId),
      ]);

      // getWorkplaceOverview does not support date-range filtering — both periods
      // return the same snapshot. Trend values will be 0 until a date-aware
      // server endpoint is available.
      const co2Kg = (currentOverview?.totalCarbonFootprintTons ?? 0) * 1000;
      void startDate; void endDate; void prevStart; void prevEnd; void prevOverview;

      return {
        totalCO2Saved: co2Kg,
        co2PerEmployee: 0,
        monthlyCost: 0,
        monthlySavings: Math.round(co2Kg * COST_PER_KG_CO2 * 100) / 100,
        totalHabitsCompleted: 0,
        activeEmployees: 0,
        co2Trend: currentOverview?.esgTrendPercent ?? 0,
        savingsTrend: 0,
      };
    } else {
      // Individual user/employee metrics
      const currentStats = await userService.getUserDashboardStats(
        entityId,
        startDate,
        endDate
      );
      const prevStats = await userService.getUserDashboardStats(
        entityId,
        prevStart,
        prevEnd
      );

      const co2Trend =
        prevStats.totalCO2 > 0
          ? ((currentStats.totalCO2 - prevStats.totalCO2) /
              prevStats.totalCO2) *
            100
          : 0;

      const currentSavings = currentStats.totalCO2 * COST_PER_KG_CO2;
      const prevSavings = prevStats.totalCO2 * COST_PER_KG_CO2;
      const savingsTrend =
        prevSavings > 0
          ? ((currentSavings - prevSavings) / prevSavings) * 100
          : 0;

      return {
        totalCO2Saved: Math.round(currentStats.totalCO2 * 100) / 100,
        co2PerEmployee: 0,
        monthlyCost: 0,
        monthlySavings: Math.round(currentSavings * 100) / 100,
        totalHabitsCompleted: currentStats.completions.length,
        activeEmployees: 0,
        co2Trend: Math.round(co2Trend * 10) / 10,
        savingsTrend: Math.round(savingsTrend * 10) / 10,
      };
    }
  },

  /**
   * Get CO2 per employee breakdown (business only).
   * Employee-level breakdown requires a dedicated server endpoint — returns empty
   * until /api/workplace/employee-breakdown is implemented.
   */
  async getCO2PerEmployee(
    businessId: string,
    _startDate?: string,
    _endDate?: string
  ): Promise<EmployeeCO2Entry[]> {
    // TODO: implement /api/workplace/employee-breakdown that returns per-employee
    // CO2 data with date-range support. For now return empty array — this method
    // is not called from any production page.
    void businessId;
    return [];
  },

  /**
   * Get monthly trend data for the last N months.
   * For business users, cross-employee aggregation requires the Admin SDK and
   * must be done server-side. Returns stub data until a dedicated trend endpoint
   * is available.
   */
  async getMonthlyTrends(
    entityId: string,
    role: UserRole,
    months: number = 6,
    businessId?: string | null
  ): Promise<MonthlyTrend[]> {
    const trends: MonthlyTrend[] = [];
    const today = new Date();

    for (let i = months - 1; i >= 0; i--) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth() + 1;
      const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
      const lastDay = new Date(year, month, 0).getDate();
      const endDate = `${year}-${String(month).padStart(2, "0")}-${lastDay}`;

      let co2 = 0;
      let habits = 0;

      if (role === "business") {
        // TODO: implement /api/workplace/monthly-trends for date-range-aware
        // business aggregations. Using 0 until available.
        void businessId; void startDate; void endDate;
      } else {
        const stats = await userService.getUserDashboardStats(
          entityId,
          startDate,
          endDate
        );
        co2 = stats.totalCO2;
        habits = stats.completions.length;
      }

      trends.push({
        month: `${year}-${String(month).padStart(2, "0")}`,
        co2Saved: Math.round(co2 * 100) / 100,
        costSavings: Math.round(co2 * COST_PER_KG_CO2 * 100) / 100,
        habitsCompleted: habits,
      });
    }

    return trends;
  },
};
