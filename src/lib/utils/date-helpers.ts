/**
 * Shared date utility helpers.
 * Used by dashboard-service and business-service to avoid duplication.
 */

/** YYYY-MM-DD of the 1st day of the current month */
export function getFirstOfMonth(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-01`;
}

/** YYYY-MM-DD of the last day of the current month */
export function getEndOfMonth(): string {
  const today = new Date();
  const lastDay = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0
  ).getDate();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${lastDay}`;
}

/** YYYY-MM-DD of the 1st day of the previous month */
export function getPrevMonthStart(): string {
  const today = new Date();
  const prevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  return `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, "0")}-01`;
}

/** YYYY-MM-DD of the last day of the previous month */
export function getPrevMonthEnd(): string {
  const today = new Date();
  const lastDay = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  const prevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  return `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, "0")}-${lastDay}`;
}
