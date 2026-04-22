"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/context/auth-context";
import { userService } from "@/lib/services/user-client-service";
import { downloadUserSustainabilityPdf } from "@/lib/services/pdf-export";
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

function getThisMonthRange() {
  const now = new Date();
  const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const end = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${lastDay}`;
  return { start, end };
}

function getLastMonthRange() {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const last = new Date(now.getFullYear(), now.getMonth(), 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    start: `${first.getFullYear()}-${pad(first.getMonth() + 1)}-01`,
    end: `${last.getFullYear()}-${pad(last.getMonth() + 1)}-${last.getDate()}`,
  };
}

function getLastYearRange() {
  const year = new Date().getFullYear() - 1;
  return { start: `${year}-01-01`, end: `${year}-12-31` };
}

export default function ReportsPage() {
  const { user, userProfile } = useAuth();
  const defaultRange = getThisMonthRange();
  const [startDate, setStartDate] = useState(defaultRange.start);
  const [endDate, setEndDate] = useState(defaultRange.end);
  const [reportData, setReportData] = useState<
    Array<{ date: string; category: string; task: string; co2SavedKg: number; points: number }>
  >([]);
  const [loading, setLoading] = useState(false);
  const periodLabel = useMemo(() => `${startDate}_to_${endDate}`, [startDate, endDate]);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const stats = await userService.getUserDashboardStats(user.uid, startDate, endDate);
      setReportData(
        stats.completions.map((c) => ({
          date: c.date,
          category: c.category,
          task: c.title,
          co2SavedKg: c.co2,
          points: c.points,
        }))
      );
    } catch (err) {
      console.error("Failed to fetch report data:", err);
    } finally {
      setLoading(false);
    }
  }, [user, startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalCO2 = reportData.reduce((s, e) => s + e.co2SavedKg, 0);
  const totalPoints = reportData.reduce((s, e) => s + e.points, 0);

  const handleDownloadPdf = () => {
    downloadUserSustainabilityPdf({
      displayName: userProfile?.displayName || "User",
      periodLabel,
      entries: reportData,
    });
  };

  const applyPreset = (preset: "thisMonth" | "lastMonth" | "lastYear") => {
    const ranges = {
      thisMonth: getThisMonthRange(),
      lastMonth: getLastMonthRange(),
      lastYear: getLastYearRange(),
    };
    const r = ranges[preset];
    setStartDate(r.start);
    setEndDate(r.end);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="headline-fun text-2xl font-semibold tracking-tight">Sustainability Reports</h1>
        <p className="text-muted-foreground">
          Personal sustainability summary from completed tasks with PDF export
        </p>
      </div>

      <Card className="fun-surface overflow-hidden float-lift">
        <CardHeader>
          <CardTitle className="text-lg">Select Report Period</CardTitle>
          <CardDescription>
            Choose a preset or set a custom date range
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => applyPreset("thisMonth")}>This Month</Button>
            <Button variant="outline" size="sm" onClick={() => applyPreset("lastMonth")}>Last Month</Button>
            <Button variant="outline" size="sm" onClick={() => applyPreset("lastYear")}>Last Year</Button>
          </div>
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onApply={fetchData}
          />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="fun-surface bg-primary/10 border-primary/20">
          <CardContent className="p-5 text-center">
            {loading ? (
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
            ) : (
              <>
                <p className="text-3xl font-bold text-primary">{totalCO2.toFixed(1)} kg</p>
                <p className="text-sm text-primary/80">CO₂ Saved</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card className="fun-surface bg-chart-2/10 border-chart-2/20">
          <CardContent className="p-5 text-center">
            {loading ? (
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-chart-2" />
            ) : (
              <>
                <p className="text-3xl font-bold text-chart-2">{totalPoints}</p>
                <p className="text-sm text-chart-2/80">Points Earned</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card className="fun-surface bg-chart-3/10 border-chart-3/20">
          <CardContent className="flex h-full items-center justify-center p-5">
            <Button
              onClick={handleDownloadPdf}
              disabled={loading || reportData.length === 0}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="fun-surface overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg">Report Preview</CardTitle>
          <CardDescription>
            {loading ? "Loading..." : `${reportData.length} completed tasks in selected period`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : reportData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <FileText className="mb-2 h-10 w-10 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">No completed tasks in this period</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="px-4 py-3 text-left font-medium">Date</th>
                    <th className="px-4 py-3 text-left font-medium">Category</th>
                    <th className="px-4 py-3 text-left font-medium">Task</th>
                    <th className="px-4 py-3 text-right font-medium">CO₂ (kg)</th>
                    <th className="px-4 py-3 text-right font-medium">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.map((entry, index) => (
                    <tr key={`${entry.date}-${entry.task}-${index}`} className="border-b last:border-0">
                      <td className="px-4 py-3 text-muted-foreground">{entry.date}</td>
                      <td className="px-4 py-3 capitalize">{entry.category}</td>
                      <td className="px-4 py-3">{entry.task}</td>
                      <td className="px-4 py-3 text-right text-primary">{entry.co2SavedKg.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right">{entry.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
