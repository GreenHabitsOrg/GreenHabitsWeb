import type { CSRReportEntry } from "@/types/types";

/**
 * Generate a CSV string from CSR/ESG report data
 */
export function generateCSRReport(
  data: CSRReportEntry[],
  startDate: string,
  endDate: string
): string {
  const headers = [
    "Date",
    "Category",
    "Task",
    "Employee",
    "CO2 Saved (kg)",
    "Points Earned",
    "Water Saved (L)",
    "Plastic Avoided (kg)",
  ];

  const rows = data.map((entry) => [
    entry.date,
    entry.category,
    `"${entry.taskTitle.replace(/"/g, '""')}"`,
    `"${entry.employeeName.replace(/"/g, '""')}"`,
    entry.co2SavedKg.toFixed(2),
    entry.pointsEarned.toString(),
    entry.waterSavedLiters.toFixed(1),
    entry.plasticAvoidedKg.toFixed(2),
  ]);

  // Add summary row
  const totalCO2 = data.reduce((sum, e) => sum + e.co2SavedKg, 0);
  const totalPoints = data.reduce((sum, e) => sum + e.pointsEarned, 0);
  const totalWater = data.reduce((sum, e) => sum + e.waterSavedLiters, 0);
  const totalPlastic = data.reduce((sum, e) => sum + e.plasticAvoidedKg, 0);

  rows.push([]);
  rows.push(["TOTALS", "", "", "", totalCO2.toFixed(2), totalPoints.toString(), totalWater.toFixed(1), totalPlastic.toFixed(2)]);
  rows.push([]);
  rows.push([`Report Period: ${startDate} to ${endDate}`]);
  rows.push([`Generated: ${new Date().toISOString()}`]);
  rows.push([`GreenHabits CSR/ESG Report`]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => (row as string[]).join(",")),
  ].join("\n");

  return csvContent;
}

/**
 * Trigger a CSV file download in the browser
 */
export function downloadCSV(csvString: string, filename: string): void {
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  link.style.display = "none";

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Convenience function to generate and download a CSR report
 */
export function downloadCSRReport(
  data: CSRReportEntry[],
  startDate: string,
  endDate: string
): void {
  const csv = generateCSRReport(data, startDate, endDate);
  const filename = `GreenHabits_CSR_Report_${startDate}_to_${endDate}.csv`;
  downloadCSV(csv, filename);
}
