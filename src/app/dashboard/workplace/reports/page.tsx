"use client";

import { useMemo, useState } from "react";
import { workplaceOverviewMock, workplaceReportEntriesMock } from "@/lib/services/dashboard-mock-data";
import {
  downloadBusinessEsgPdf,
  downloadUserSustainabilityPdf,
} from "../../../../lib/services/pdf-export";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Download } from "lucide-react";

export default function WorkplaceReportsPage() {
  const sortedEntryDates = [...workplaceReportEntriesMock]
    .map((entry) => entry.date)
    .sort((left, right) => left.localeCompare(right));
  const defaultFromDate = sortedEntryDates[0] ?? "";
  const defaultToDate = sortedEntryDates[sortedEntryDates.length - 1] ?? "";

  const [periodPreset, setPeriodPreset] = useState<"last-month" | "year" | "lifetime" | "custom">("year");
  const [hideIdentities, setHideIdentities] = useState(true);
  const [customFromDate, setCustomFromDate] = useState(defaultFromDate);
  const [customToDate, setCustomToDate] = useState(defaultToDate);

  const filteredEntries = useMemo(() => {
    if (periodPreset === "lifetime") {
      return workplaceReportEntriesMock;
    }

    const now = new Date();

    if (periodPreset === "last-month") {
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

      return workplaceReportEntriesMock.filter((entry) => {
        const entryDate = new Date(`${entry.date}T00:00:00`);
        return entryDate >= previousMonthStart && entryDate < currentMonthStart;
      });
    }

    if (periodPreset === "custom") {
      if (!customFromDate || !customToDate) {
        return [];
      }

      const fromDate = new Date(`${customFromDate}T00:00:00`);
      const toDate = new Date(`${customToDate}T23:59:59`);

      if (fromDate > toDate) {
        return [];
      }

      return workplaceReportEntriesMock.filter((entry) => {
        const entryDate = new Date(`${entry.date}T00:00:00`);
        return entryDate >= fromDate && entryDate <= toDate;
      });
    }

    const oneYearAgo = new Date(now);
    oneYearAgo.setFullYear(now.getFullYear() - 1);

    return workplaceReportEntriesMock.filter((entry) => {
      const entryDate = new Date(`${entry.date}T00:00:00`);
      return entryDate >= oneYearAgo && entryDate <= now;
    });
  }, [periodPreset, customFromDate, customToDate]);

  const employeeReportRows = useMemo(() => {
    const byEmployee = filteredEntries.reduce(
      (acc, entry) => {
        if (!acc[entry.employeeName]) {
          acc[entry.employeeName] = {
            employeeName: entry.employeeName,
            tasksCompleted: 0,
            totalCo2SavedKg: 0,
            totalPoints: 0,
            lastActivityDate: entry.date,
          };
        }

        acc[entry.employeeName].tasksCompleted += 1;
        acc[entry.employeeName].totalCo2SavedKg += entry.co2SavedKg;
        acc[entry.employeeName].totalPoints += entry.points;

        if (new Date(entry.date) > new Date(acc[entry.employeeName].lastActivityDate)) {
          acc[entry.employeeName].lastActivityDate = entry.date;
        }

        return acc;
      },
      {} as Record<
        string,
        {
          employeeName: string;
          tasksCompleted: number;
          totalCo2SavedKg: number;
          totalPoints: number;
          lastActivityDate: string;
        }
      >
    );

    return Object.values(byEmployee).sort((left, right) => right.totalPoints - left.totalPoints);
  }, [filteredEntries]);

  const summary = useMemo(() => {
    const totalCo2 = filteredEntries.reduce((sum, item) => sum + item.co2SavedKg, 0);
    const totalPoints = filteredEntries.reduce((sum, item) => sum + item.points, 0);
    return { totalCo2, totalPoints, entries: filteredEntries.length };
  }, [filteredEntries]);

  const handleDownload = () => {
    downloadBusinessEsgPdf({
      periodLabel: periodPreset,
      hideEmployeeIdentities: hideIdentities,
      overview: workplaceOverviewMock,
      entries: filteredEntries,
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Workplace Reports</h1>
        <p className="text-muted-foreground">
          ESG report overview with PDF export for selected period
        </p>
      </div>

      <Card className="fun-surface overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg">Report Options</CardTitle>
          <CardDescription>Configure export period and employee identity visibility</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { value: "last-month", label: "Last Month" },
              { value: "year", label: "Last Year" },
              { value: "lifetime", label: "Lifetime" },
              { value: "custom", label: "Custom" },
            ].map((option) => (
              <Button
                key={option.value}
                type="button"
                variant={periodPreset === option.value ? "default" : "outline"}
                className="justify-start"
                onClick={() => setPeriodPreset(option.value as "last-month" | "year" | "lifetime" | "custom")}
              >
                {option.label}
              </Button>
            ))}
          </div>

          {periodPreset === "custom" && (
            <div className="grid gap-3 rounded-lg border border-border/50 p-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="custom-from-date" className="text-sm">
                  From
                </Label>
                <input
                  id="custom-from-date"
                  type="date"
                  value={customFromDate}
                  max={customToDate || undefined}
                  onChange={(event) => setCustomFromDate(event.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="custom-to-date" className="text-sm">
                  To
                </Label>
                <input
                  id="custom-to-date"
                  type="date"
                  value={customToDate}
                  min={customFromDate || undefined}
                  onChange={(event) => setCustomToDate(event.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-lg border border-border/50 p-3">
            <input
              type="checkbox"
              id="hide-identities"
              checked={hideIdentities}
              onChange={(event) => setHideIdentities(event.target.checked)}
              className="h-4 w-4 rounded border border-border"
            />
            <Label htmlFor="hide-identities" className="text-sm">
              Hide employee identities in report (default)
            </Label>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="fun-surface">
          <CardContent className="p-5 text-center">
            <p className="text-3xl font-bold text-primary">{summary.totalCo2.toFixed(1)} kg</p>
            <p className="text-xs text-muted-foreground">CO₂ Saved in Period</p>
          </CardContent>
        </Card>
        <Card className="fun-surface">
          <CardContent className="p-5 text-center">
            <p className="text-3xl font-bold text-chart-2">{summary.totalPoints}</p>
            <p className="text-xs text-muted-foreground">Points Logged</p>
          </CardContent>
        </Card>
        <Card className="fun-surface">
          <CardContent className="p-5 text-center">
            <p className="text-3xl font-bold text-chart-3">{summary.entries}</p>
            <p className="text-xs text-muted-foreground">Task Entries</p>
          </CardContent>
        </Card>
      </div>

      <Card className="fun-surface overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg">Employee Report Data</CardTitle>
          <CardDescription>Scrollable table of employee performance for the selected reporting period</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-80 overflow-auto rounded-lg border border-border/50">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="sticky top-0 bg-background">
                <tr className="border-b border-border/60 text-left">
                  <th className="px-4 py-3 font-medium">Employee</th>
                  <th className="px-4 py-3 font-medium">Tasks</th>
                  <th className="px-4 py-3 font-medium">CO₂ Saved</th>
                  <th className="px-4 py-3 font-medium">Points</th>
                  <th className="px-4 py-3 font-medium">Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {employeeReportRows.length > 0 ? (
                  employeeReportRows.map((row) => (
                    <tr key={row.employeeName} className="border-b border-border/40 last:border-0">
                      <td className="px-4 py-3">{hideIdentities ? "Anonymous" : row.employeeName}</td>
                      <td className="px-4 py-3">{row.tasksCompleted}</td>
                      <td className="px-4 py-3">{row.totalCo2SavedKg.toFixed(1)} kg</td>
                      <td className="px-4 py-3">{row.totalPoints}</td>
                      <td className="px-4 py-3">{new Date(row.lastActivityDate).toLocaleDateString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                      No employee data available for this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="fun-surface overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">ESG Export</CardTitle>
            <CardDescription>Generate a detailed professional PDF report</CardDescription>
          </div>
          <Button onClick={handleDownload} className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Download className="mr-2 h-4 w-4" />
            Download ESG PDF
          </Button>
        </CardHeader>
      </Card>

      <Card className="fun-surface overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Employee Sustainability PDF</CardTitle>
            <CardDescription>Quick anonymous-ready sustainability report variant</CardDescription>
          </div>
          <Button
            variant="outline"
            onClick={() => downloadUserSustainabilityPdf({
              displayName: "Employee",
              periodLabel: periodPreset,
              entries: filteredEntries,
            })}
          >
            <Download className="mr-2 h-4 w-4" />
            Download Sustainability PDF
          </Button>
        </CardHeader>
      </Card>
    </div>
  );
}
