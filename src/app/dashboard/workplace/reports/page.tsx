"use client";

import { useMemo, useState } from "react";
import { workplaceMockOverviewFull, workplaceReportEntriesMockFull, MOCK_COMPANY_NAME } from "@/lib/services/dashboard-mock-data";
import { downloadBusinessEsgPdf } from "@/lib/services/pdf-export";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Download } from "lucide-react";
import type { WorkplaceOverviewData } from "@/types/types";

type Preset = "this-month" | "last-month" | "year" | "lifetime" | "custom";

function getDateRange(preset: Preset, customFrom: string, customTo: string) {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  if (preset === "this-month") {
    const y = now.getFullYear(), m = now.getMonth();
    const last = new Date(y, m + 1, 0).getDate();
    const pad2 = (n: number) => String(n).padStart(2, "0");
    return { start: `${y}-${pad2(m + 1)}-01`, end: `${y}-${pad2(m + 1)}-${last}` };
  }
  if (preset === "last-month") {
    const pm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const pme = new Date(now.getFullYear(), now.getMonth(), 0);
    return { start: `${pm.getFullYear()}-${pad(pm.getMonth() + 1)}-01`, end: `${pme.getFullYear()}-${pad(pme.getMonth() + 1)}-${pme.getDate()}` };
  }
  if (preset === "year") {
    const y = now.getFullYear() - 1;
    return { start: `${y}-01-01`, end: `${y}-12-31` };
  }
  if (preset === "lifetime") {
    return { start: "2020-01-01", end: now.toISOString().slice(0, 10) };
  }
  return { start: customFrom, end: customTo };
}

export default function WorkplaceReportsPage() {
  const companyName = MOCK_COMPANY_NAME;
  const [overview] = useState<WorkplaceOverviewData | null>(workplaceMockOverviewFull);
  const [preset, setPreset] = useState<Preset>("this-month");
  const [hideIdentities, setHideIdentities] = useState(true);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState(new Date().toISOString().slice(0, 10));

  const { start, end } = useMemo(() => getDateRange(preset, customFrom, customTo), [preset, customFrom, customTo]);

  const periodLabel = useMemo(() => {
    const labels: Record<Preset, string> = {
      "this-month": "May 2026",
      "last-month": "Last Month",
      year: "Last Year",
      lifetime: "Lifetime",
      custom: `${start} to ${end}`,
    };
    return labels[preset];
  }, [preset, start, end]);

  const entries = useMemo(() => {
    const { start, end } = getDateRange(preset, customFrom, customTo);
    const nameToAnon = new Map<string, string>();
    let idx = 0;
    return workplaceReportEntriesMockFull
      .filter(e => e.date >= start && e.date <= end)
      .map(e => {
        if (!nameToAnon.has(e.employeeName)) {
          idx++;
          nameToAnon.set(e.employeeName, `Employee ${String(idx).padStart(3, "0")}`);
        }
        return {
          label: hideIdentities ? nameToAnon.get(e.employeeName)! : e.employeeName,
          co2SavedKg: e.co2SavedKg,
          habitsCompleted: 1,
          date: e.date,
          category: e.category,
          task: e.task,
          points: e.points,
        };
      });
  }, [preset, customFrom, customTo, hideIdentities]);

  const summary = useMemo(() => ({
    totalCO2: entries.reduce((s, e) => s + e.co2SavedKg, 0),
    totalPoints: entries.reduce((s, e) => s + e.points, 0),
    count: entries.length,
  }), [entries]);

  const byEmployee = useMemo(() => {
    const map: Record<string, { label: string; tasks: number; co2: number; points: number; lastDate: string }> = {};
    for (const e of entries) {
      if (!map[e.label]) map[e.label] = { label: e.label, tasks: 0, co2: 0, points: 0, lastDate: e.date };
      map[e.label].tasks += 1;
      map[e.label].co2 += e.co2SavedKg;
      map[e.label].points += e.points;
      if (e.date > map[e.label].lastDate) map[e.label].lastDate = e.date;
    }
    return Object.values(map).sort((a, b) => b.points - a.points);
  }, [entries]);

  const handleDownload = () => {
    if (!overview) return;
    downloadBusinessEsgPdf({
      companyName,
      periodLabel,
      hideEmployeeIdentities: hideIdentities,
      overview,
      entries: entries.map(e => ({ date: e.date, category: e.category, task: e.task, label: e.label, co2SavedKg: e.co2SavedKg, points: e.points })),
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="headline-fun text-2xl font-semibold tracking-tight">Workplace Reports</h1>
        <p className="text-muted-foreground">ESG summary with PDF export · Employee task completion overview</p>
      </div>

      {/* Controls */}
      <Card className="fun-surface overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg">Report Options</CardTitle>
          <CardDescription>Select period and identity visibility</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {([
              ["this-month", "This Month"],
              ["last-month", "Last Month"],
              ["year",       "Last Year"],
              ["lifetime",   "Lifetime"],
              ["custom",     "Custom"],
            ] as [Preset, string][]).map(([v, l]) => (
              <Button key={v} variant={preset === v ? "default" : "outline"} className="justify-start" onClick={() => setPreset(v)}>{l}</Button>
            ))}
          </div>

          {preset === "custom" && (
            <div className="grid gap-3 rounded-lg border border-border/50 p-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="custom-from">From</Label>
                <input
                  id="custom-from"
                  type="date"
                  value={customFrom}
                  max={customTo}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-card/70 px-3 py-2 text-sm backdrop-blur-md"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="custom-to">To</Label>
                <input
                  id="custom-to"
                  type="date"
                  value={customTo}
                  min={customFrom}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-card/70 px-3 py-2 text-sm backdrop-blur-md"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-lg border border-border/50 p-3">
            <input type="checkbox" id="hide-ids" checked={hideIdentities} onChange={e => setHideIdentities(e.target.checked)} className="h-4 w-4 rounded border border-border" />
            <Label htmlFor="hide-ids" className="text-sm cursor-pointer">Hide employee identities in report (default: on)</Label>
          </div>

          <Button variant="outline" className="w-full sm:w-auto">Apply</Button>
        </CardContent>
      </Card>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { value: `${summary.totalCO2.toFixed(1)} kg`, label: "CO₂ Saved", color: "text-primary" },
          { value: String(summary.totalPoints), label: "Points Logged", color: "text-chart-2" },
          { value: String(summary.count), label: "Task Entries", color: "text-chart-3" },
        ].map(({ value, label, color }) => (
          <Card key={label} className="fun-surface">
            <CardContent className="p-5 text-center">
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Employee Table */}
      <Card className="fun-surface overflow-hidden">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg">Employee Task Summary</CardTitle>
            {/* {overview?.source === "mock" && <Badge variant="secondary" className="text-xs">Demo data</Badge>} */}
          </div>
          <CardDescription>Aggregate view per employee for the selected period</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-80 overflow-auto rounded-lg border border-border/50">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="sticky top-0 bg-card/80 backdrop-blur-md">
                <tr className="border-b border-border/60 text-left">
                  <th className="px-4 py-3 font-medium">Employee</th>
                  <th className="px-4 py-3 font-medium">Tasks</th>
                  <th className="px-4 py-3 font-medium">CO₂ Saved</th>
                  <th className="px-4 py-3 font-medium">Points</th>
                  <th className="px-4 py-3 font-medium">Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {byEmployee.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">No employee data for this period.</td></tr>
                ) : byEmployee.map((row) => (
                  <tr key={row.label} className="border-b border-border/40 last:border-0">
                    <td className="px-4 py-3">{row.label}</td>
                    <td className="px-4 py-3">{row.tasks}</td>
                    <td className="px-4 py-3">{row.co2.toFixed(1)} kg</td>
                    <td className="px-4 py-3">{row.points}</td>
                    <td className="px-4 py-3">{row.lastDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ESG Export */}
      <Card className="fun-surface overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">ESG PDF Export</CardTitle>
            <CardDescription>Detailed professional ESG report including GHG scopes, resource metrics, and employee summary</CardDescription>
          </div>
          <Button onClick={handleDownload} disabled={!overview} className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Download className="mr-2 h-4 w-4" />
            Download ESG PDF
          </Button>
        </CardHeader>
      </Card>
    </div>
  );
}
