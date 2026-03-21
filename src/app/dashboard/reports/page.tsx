"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/context/auth-context";
import { businessService } from "@/lib/services/business-service";
import { userService } from "@/lib/services/user-service";
import { downloadCSRReport } from "@/lib/services/csv-export";
import { DateRangePicker } from "@/components/dashboard/date-range-picker";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, Loader2 } from "lucide-react";
import type { CSRReportEntry } from "@/types/types";

function getThisMonthRange() {
  const now = new Date();
  const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const end = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${lastDay}`;
  return { start, end };
}

export default function ReportsPage() {
  const { user, userProfile, role } = useAuth();
  const defaultRange = getThisMonthRange();
  const [startDate, setStartDate] = useState(defaultRange.start);
  const [endDate, setEndDate] = useState(defaultRange.end);
  const [reportData, setReportData] = useState<CSRReportEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const isBusiness = role === "business";

  const generateReport = async () => {
    if (!user || !userProfile) return;

    setLoading(true);
    setHasGenerated(true);

    try {
      const entries: CSRReportEntry[] = [];

      if (isBusiness && userProfile.businessId) {
        // Business: get all employee data
        const employees = await businessService.getBusinessEmployees(
          userProfile.businessId
        );

        for (const emp of employees) {
          const stats = await userService.getUserDashboardStats(
            emp.userId,
            startDate,
            endDate
          );

          for (const completion of stats.completions) {
            entries.push({
              date: completion.date,
              category: completion.category,
              taskTitle: completion.title,
              employeeName: emp.displayName,
              co2SavedKg: completion.co2,
              pointsEarned: completion.points,
              waterSavedLiters: 0,
              plasticAvoidedKg: 0,
            });
          }
        }
      } else {
        // Individual user
        const stats = await userService.getUserDashboardStats(
          user.uid,
          startDate,
          endDate
        );

        for (const completion of stats.completions) {
          entries.push({
            date: completion.date,
            category: completion.category,
            taskTitle: completion.title,
            employeeName: userProfile.displayName || "You",
            co2SavedKg: completion.co2,
            pointsEarned: completion.points,
            waterSavedLiters: 0,
            plasticAvoidedKg: 0,
          });
        }
      }

      setReportData(entries);
    } catch (error) {
      console.error("Error generating report:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (reportData.length === 0) return;
    downloadCSRReport(reportData, startDate, endDate);
  };

  // Auto-generate on first load
  useEffect(() => {
    if (user && userProfile && !hasGenerated) {
      generateReport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, userProfile]);

  const totalCO2 = reportData.reduce((sum, e) => sum + e.co2SavedKg, 0);
  const totalPoints = reportData.reduce((sum, e) => sum + e.pointsEarned, 0);
  const uniqueDays = new Set(reportData.map((e) => e.date)).size;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          CSR / ESG Reports
        </h1>
        <p className="text-muted-foreground">
          Generate and download your sustainability reports for any period
        </p>
      </div>

      {/* Date range picker */}
      <Card className="fun-surface overflow-hidden float-lift">
        <CardHeader>
          <CardTitle className="text-lg">Select Report Period</CardTitle>
          <CardDescription>
            Choose a preset or custom date range for your report
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onApply={generateReport}
          />
        </CardContent>
      </Card>

      {/* Report summary */}
      {hasGenerated && !loading && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="fun-surface bg-primary/10 border-primary/20 float-lift">
            <CardContent className="p-5 text-center">
              <p className="text-3xl font-bold text-primary">
                {totalCO2.toFixed(1)} kg
              </p>
              <p className="text-sm text-primary/80">CO₂ Saved</p>
            </CardContent>
          </Card>
          <Card className="fun-surface bg-chart-2/10 border-chart-2/20 float-lift">
            <CardContent className="p-5 text-center">
              <p className="text-3xl font-bold text-chart-2">{totalPoints}</p>
              <p className="text-sm text-chart-2/80">Points Earned</p>
            </CardContent>
          </Card>
          <Card className="fun-surface bg-chart-3/10 border-chart-3/20 float-lift">
            <CardContent className="p-5 text-center">
              <p className="text-3xl font-bold text-chart-3">{uniqueDays}</p>
              <p className="text-sm text-chart-3/80">Active Days</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Report table */}
      <Card className="fun-surface overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Report Preview</CardTitle>
            <CardDescription>
              {reportData.length} entries for {startDate} to {endDate}
            </CardDescription>
          </div>
          <Button
            onClick={handleDownload}
            disabled={reportData.length === 0 || loading}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Download className="mr-2 h-4 w-4" />
            Download CSV
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : reportData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="mb-3 h-12 w-12 text-muted-foreground/40" />
              <p className="text-sm font-medium text-muted-foreground">
                No data found for this period
              </p>
              <p className="text-xs text-muted-foreground/70">
                Try selecting a different date range
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="px-4 py-3 text-left font-medium">Date</th>
                    <th className="px-4 py-3 text-left font-medium">
                      Category
                    </th>
                    <th className="px-4 py-3 text-left font-medium">Task</th>
                    {isBusiness && (
                      <th className="px-4 py-3 text-left font-medium">
                        Employee
                      </th>
                    )}
                    <th className="px-4 py-3 text-right font-medium">
                      CO₂ (kg)
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      Points
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.slice(0, 50).map((entry, i) => (
                    <tr
                      key={i}
                      className="border-b last:border-0 hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-4 py-3 text-muted-foreground">
                        {entry.date}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full bg-primary/20 px-2.5 py-0.5 text-xs font-medium capitalize text-primary">
                          {entry.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {entry.taskTitle}
                      </td>
                      {isBusiness && (
                        <td className="px-4 py-3 text-muted-foreground">
                          {entry.employeeName}
                        </td>
                      )}
                      <td className="px-4 py-3 text-right font-medium text-primary">
                        {entry.co2SavedKg.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {entry.pointsEarned}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {reportData.length > 50 && (
                  <tfoot>
                    <tr>
                      <td
                        colSpan={isBusiness ? 6 : 5}
                        className="px-4 py-3 text-center text-sm text-muted-foreground"
                      >
                        Showing 50 of {reportData.length} entries. Download CSV
                        for full report.
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
