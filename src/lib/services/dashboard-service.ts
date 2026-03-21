import { userService } from "./user-service";
import { businessService } from "./business-service";
import type {
  UserRole,
  DashboardMetrics,
  EmployeeCO2Entry,
  MonthlyTrend,
} from "@/types/types";

/**
 * Get the date string for the first day of the current month
 */
function getFirstOfMonth(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-01`;
}

/**
 * Get the date string for the last day of the current month
 */
function getEndOfMonth(): string {
  const today = new Date();
  const lastDay = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0
  ).getDate();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${lastDay}`;
}

/**
 * Get the date string for the first day of the previous month
 */
function getPrevMonthStart(): string {
  const today = new Date();
  const prevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  return `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, "0")}-01`;
}

function getPrevMonthEnd(): string {
  const today = new Date();
  const lastDay = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  const prevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  return `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, "0")}-${lastDay}`;
}

// Cost per kg CO2 saved (industry average carbon credit price)
const COST_PER_KG_CO2 = 0.05;

export const dashboardService = {
  /**
   * Get overview metrics for the dashboard
   */
  async getOverviewMetrics(
    entityId: string,
    role: UserRole,
    businessId?: string
  ): Promise<DashboardMetrics> {
    const startDate = getFirstOfMonth();
    const endDate = getEndOfMonth();
    const prevStart = getPrevMonthStart();
    const prevEnd = getPrevMonthEnd();

    if (role === "business" && businessId) {
      // Business-level metrics
      const currentStats = await businessService.getBusinessDashboardStats(
        businessId,
        startDate,
        endDate
      );
      const prevStats = await businessService.getBusinessDashboardStats(
        businessId,
        prevStart,
        prevEnd
      );

      const co2Trend =
        prevStats.totalCO2Saved > 0
          ? ((currentStats.totalCO2Saved - prevStats.totalCO2Saved) /
              prevStats.totalCO2Saved) *
            100
          : 0;
      const savingsTrend =
        prevStats.totalCostSavings > 0
          ? ((currentStats.totalCostSavings - prevStats.totalCostSavings) /
              prevStats.totalCostSavings) *
            100
          : 0;

      return {
        totalCO2Saved: currentStats.totalCO2Saved,
        co2PerEmployee: currentStats.co2PerEmployee,
        monthlyCost: 0, // Placeholder: business subscription cost
        monthlySavings: currentStats.totalCostSavings,
        totalHabitsCompleted: currentStats.totalHabitsCompleted,
        activeEmployees: currentStats.employeeBreakdown.length,
        co2Trend: Math.round(co2Trend * 10) / 10,
        savingsTrend: Math.round(savingsTrend * 10) / 10,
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
   * Get CO2 per employee breakdown (business only)
   */
  async getCO2PerEmployee(
    businessId: string,
    startDate?: string,
    endDate?: string
  ): Promise<EmployeeCO2Entry[]> {
    const start = startDate || getFirstOfMonth();
    const end = endDate || getEndOfMonth();

    const stats = await businessService.getBusinessDashboardStats(
      businessId,
      start,
      end
    );

    return stats.employeeBreakdown.map((emp) => ({
      employeeId: emp.userId,
      employeeName: emp.name,
      co2Saved: emp.co2Saved,
      habitsCompleted: emp.habitsCompleted,
      streak: 0, // Would require additional query per employee
    }));
  },

  /**
   * Get monthly trend data for the last N months
   */
  async getMonthlyTrends(
    entityId: string,
    role: UserRole,
    months: number = 6,
    businessId?: string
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

      if (role === "business" && businessId) {
        const stats = await businessService.getBusinessDashboardStats(
          businessId,
          startDate,
          endDate
        );
        co2 = stats.totalCO2Saved;
        habits = stats.totalHabitsCompleted;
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
