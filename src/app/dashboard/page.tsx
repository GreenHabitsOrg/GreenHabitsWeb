"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/context/auth-context";
import { dashboardService } from "@/lib/services/dashboard-service";
import { useTaskCompletions } from "@/lib/hooks/useTaskCompletions";
import { useValidationJobs } from "@/lib/hooks/useValidationJobs";
import {
  workplaceAlertsMock,
  workplaceOverviewMock,
  scopeEmissionsMock,
} from "@/lib/services/dashboard-mock-data";
import { StatCard } from "@/components/dashboard/stat-card";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { DashboardMetrics } from "@/types/types";
import {
  CloudOff,
  Zap,
  Leaf,
  TrendingUp,
  Award,
  Flame,
  Building2,
  ArrowUpRight,
  AlertTriangle,
  Info,
} from "lucide-react";

function ScopeEmissionsChart() {
  const maxTotal = Math.max(
    ...scopeEmissionsMock.map((item) => item.scope3),
    1
  );

  return (
    <Card className="fun-surface overflow-hidden lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-lg">Scope 3 Emissions (MoM)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {scopeEmissionsMock.map((item) => {
            const total = item.scope3;
            const height = Math.max((item.scope3 / maxTotal) * 180, 40);

            return (
              <div key={item.month} className="flex flex-col items-center gap-2">
                <div
                  className="flex w-10 flex-col justify-end overflow-hidden rounded-lg border border-border/40 bg-muted/20"
                  style={{ height: `${height}px` }}
                >
                  <div
                    className="w-full bg-chart-5"
                    style={{ height: "100%" }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">{item.month}</p>
                <p className="text-xs font-semibold">{total.toFixed(0)} t</p>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-chart-5" /> Scope 3
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function WorkplaceOverviewCards() {
  const netZeroProgress = useMemo(() => {
    const reductionNeeded =
      workplaceOverviewMock.netZero.currentTons - workplaceOverviewMock.netZero.targetTons;
    const baseline = workplaceOverviewMock.netZero.currentTons;
    return Math.max(0, Math.min(((baseline - reductionNeeded) / baseline) * 100, 100));
  }, []);

  return (
    <>
      {workplaceOverviewMock.isMockData && (
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-3 py-1 text-xs text-muted-foreground">
          <Info className="h-3 w-3" />
          Demo data — connect your ESG data source to see live metrics
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Carbon Footprint"
          value={`${workplaceOverviewMock.totalCarbonFootprintTons.toFixed(1)} tCO₂e`}
          subtitle="Current reporting cycle"
          icon={<CloudOff className="h-6 w-6" />}
          variant="green"
        />
        <StatCard
          title="Overall ESG Score"
          value={`${workplaceOverviewMock.overallEsgScore}/100`}
          subtitle={`+${workplaceOverviewMock.esgTrendPercent}% vs previous year`}
          icon={<TrendingUp className="h-6 w-6" />}
          variant="blue"
        />
        <StatCard
          title="Renewable Energy"
          value={`${workplaceOverviewMock.renewableEnergyPercent}%`}
          subtitle="Renewable share"
          icon={<Zap className="h-6 w-6" />}
          variant="amber"
        />
        <StatCard
          title="Net-Zero Target"
          value={`${workplaceOverviewMock.netZero.targetYear}`}
          subtitle="Target milestone year"
          icon={<Leaf className="h-6 w-6" />}
          variant="teal"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ScopeEmissionsChart />

        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Renewable Energy</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <ProgressRing
              value={workplaceOverviewMock.renewableEnergyPercent}
              size={130}
              color="currentColor"
              label="Share"
              sublabel={`${workplaceOverviewMock.energy.renewablePercent}% renewable`}
            />
            <p className="text-center text-xs text-muted-foreground">
              Fossil fuel usage: {workplaceOverviewMock.energy.fossilPercent}%
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Energy Consumption</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Total energy: {workplaceOverviewMock.energy.totalKwh.toLocaleString()} kWh</p>
            <p>Efficiency initiatives: {workplaceOverviewMock.energy.efficiencyInitiatives}</p>
          </CardContent>
        </Card>

        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Waste Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Total waste: {workplaceOverviewMock.waste.totalWasteTons} tons</p>
            <p>Recycling rate: {workplaceOverviewMock.waste.recyclingRatePercent}%</p>
            <p>Hazardous waste: {workplaceOverviewMock.waste.hazardousWasteTons} tons</p>
          </CardContent>
        </Card>

        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Water & Biodiversity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Water consumed: {workplaceOverviewMock.water.consumedM3.toLocaleString()} m³</p>
            <p>Water recycled: {workplaceOverviewMock.water.recycledM3.toLocaleString()} m³</p>
            <p>Ecosystem impact: {workplaceOverviewMock.biodiversity.ecosystemImpact}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="fun-surface overflow-hidden lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Net-Zero Progress Tracker</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Current emissions</span>
                <span className="font-medium">
                  {workplaceOverviewMock.netZero.currentTons.toFixed(1)} tCO₂e
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-primary/10">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${netZeroProgress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Target: {workplaceOverviewMock.netZero.targetTons} tCO₂e</span>
                <span>Goal year: {workplaceOverviewMock.netZero.targetYear}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Key Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {workplaceAlertsMock.map((alert) => (
              <div
                key={alert.id}
                className="rounded-xl border border-border/60 bg-muted/10 p-3"
              >
                <div className="mb-1 flex items-center gap-2 text-sm font-medium">
                  <AlertTriangle className="h-4 w-4 text-chart-5" />
                  <span className="capitalize">{alert.severity}</span>
                </div>
                <p className="text-xs text-muted-foreground">{alert.message}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function TaskContributionGrid({ 
  totalTasks,
  activityHistory,
}: { 
  totalTasks: number;
  activityHistory?: Array<{ date: string; [key: string]: unknown }>;
}) {
  const contribution = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const daysToShow = 140;
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - daysToShow + 1);

    const dayItems = Array.from({ length: daysToShow }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + index);
      return {
        date,
        dateLabel: date.toISOString().slice(0, 10),
        count: 0,
      };
    });

    if (activityHistory && activityHistory.length > 0) {
      const dateMap = new Map<string, number>();
      activityHistory.forEach((comp) => {
        const d = comp.date.split("T")[0];
        dateMap.set(d, (dateMap.get(d) || 0) + 1);
      });
      dayItems.forEach((day) => {
        day.count = dateMap.get(day.dateLabel) || 0;
      });
    }

    const maxCount = Math.max(...dayItems.map((day) => day.count), 0);

    const cellsBeforeStart = startDate.getDay();
    const paddedDays: Array<(typeof dayItems)[number] | null> = [
      ...Array.from({ length: cellsBeforeStart }, () => null),
      ...dayItems,
    ];

    const trailingCells = (7 - (paddedDays.length % 7)) % 7;
    if (trailingCells > 0) {
      paddedDays.push(...Array.from({ length: trailingCells }, () => null));
    }

    const weekColumns = [] as Array<{
      days: Array<(typeof dayItems)[number] | null>;
      showMonthDivider: boolean;
    }>;

    let previousMonthKey = "";
    for (let index = 0; index < paddedDays.length; index += 7) {
      const week = paddedDays.slice(index, index + 7);
      const firstDayInWeek = week.find((day) => day !== null);
      const monthKey = firstDayInWeek
        ? `${firstDayInWeek.date.getFullYear()}-${firstDayInWeek.date.getMonth()}`
        : previousMonthKey;

      const showMonthDivider = Boolean(previousMonthKey && monthKey && previousMonthKey !== monthKey);

      weekColumns.push({
        days: week,
        showMonthDivider,
      });

      previousMonthKey = monthKey;
    }

    return {
      maxCount,
      weekColumns,
    };
  }, [activityHistory]);

  const levelClass = (count: number) => {
    if (count === 0) return "bg-muted/40";
    if (contribution.maxCount <= 1) return "bg-chart-5";

    const ratio = count / contribution.maxCount;
    if (ratio <= 0.25) return "bg-chart-5/25";
    if (ratio <= 0.5) return "bg-chart-5/45";
    if (ratio <= 0.75) return "bg-chart-5/70";
    return "bg-chart-5";
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto overflow-y-hidden pb-1">
        <div className="flex w-full min-w-[560px] gap-1">
          {contribution.weekColumns.map((week, weekIndex) => (
            <div
              key={`week-${weekIndex}`}
              className={`flex flex-col gap-1 ${
                week.showMonthDivider ? "ml-2 border-l border-border/70 pl-2" : ""
              } min-w-[12px] flex-1`}
            >
              {week.days.map((day, dayIndex) =>
                day ? (
                  <div
                    key={day.dateLabel}
                    title={`${day.date.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}: ${day.count} completed task${day.count === 1 ? "" : "s"}`}
                    className={`aspect-square w-full rounded-[3px] ${levelClass(day.count)}`}
                  />
                ) : (
                  <div
                    key={`empty-${weekIndex}-${dayIndex}`}
                    className="aspect-square w-full rounded-[3px] bg-transparent"
                  />
                )
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Last 20 weeks</span>
        <span>{totalTasks} tasks completed all-time</span>
      </div>
    </div>
  );
}

function PersonalDashboard({
  metrics,
  activityHistory,
  role,
  hasWorkplace,
}: {
  metrics: DashboardMetrics | null;
  activityHistory: Array<{ date: string; [key: string]: unknown }>;
  role: "user" | "employee";
  hasWorkplace: boolean;
}) {
  const { userProfile } = useAuth();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="CO₂ Saved"
          value={`${metrics?.totalCO2Saved?.toFixed(1) || "0"} kg`}
          subtitle="Your personal impact"
          icon={<CloudOff className="h-6 w-6" />}
          trend={metrics?.co2Trend}
          variant="green"
        />
        <StatCard
          title="Current Streak"
          value={`${userProfile?.stats?.currentStreak || 0} days`}
          subtitle={`Longest: ${userProfile?.stats?.longestStreak || 0} days`}
          icon={<Flame className="h-6 w-6" />}
          variant="blue"
        />
        <StatCard
          title="Total Points"
          value={userProfile?.stats?.totalPoints || 0}
          subtitle={`Level ${userProfile?.stats?.level || 1}`}
          icon={<Award className="h-6 w-6" />}
          variant="rose"
        />
        <StatCard
          title="Habits This Month"
          value={metrics?.totalHabitsCompleted || 0}
          subtitle="Completed habits"
          icon={<TrendingUp className="h-6 w-6" />}
          variant="teal"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="fun-surface relative overflow-hidden float-lift">
          <CardHeader>
            <CardTitle className="text-lg">Overall Progress</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6">
            <div className="text-primary">
              <ProgressRing
                value={Math.min(((metrics?.totalHabitsCompleted || 0) / 30) * 100, 100)}
                size={140}
                color="currentColor"
                label="Monthly Goal"
                sublabel={`${metrics?.totalHabitsCompleted || 0} / 30 habits`}
              />
            </div>
            <div className="grid w-full grid-cols-2 gap-4 text-center">
              <div className="col-span-2">
                <p className="text-2xl font-bold text-primary">
                  {(userProfile?.stats?.carbonSaved || 0).toFixed(1)}
                </p>
                <p className="text-xs text-muted-foreground">Total CO₂ (kg)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="fun-surface relative overflow-hidden float-lift lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Task Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <TaskContributionGrid 
              totalTasks={userProfile?.stats?.completedHabits || 0} 
              activityHistory={activityHistory}
            />
          </CardContent>
        </Card>
      </div>

      {role === "employee" && hasWorkplace && (
        <Card className="fun-surface overflow-hidden border-primary/30">
          <CardHeader>
            <CardTitle className="text-lg">Workplace Overview Access</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              You can also access your organization dashboard, ESG metrics and workplace reports.
            </p>
            <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Link href="/dashboard/workplace">
                Open Workplace
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </>
  );
}

export default function DashboardPage() {
  const { user, userProfile, role } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  // Compute the 140-day window once per render cycle. useMemo keeps the
  // strings referentially stable so the hooks below don't re-subscribe on
  // every render — the dates only change if the component is unmounted and
  // remounted on a different calendar day.
  const { startDateStr, endDateStr } = useMemo(() => {
    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - 140);
    return {
      startDateStr: start.toISOString().split("T")[0],
      endDateStr: today.toISOString().split("T")[0],
    };
  }, []);

  // Live task-completion stream — replaces the one-shot getUserDashboardStats
  // call so the activity grid updates automatically when new completions land.
  const { completions: activityHistory } = useTaskCompletions(
    user?.uid,
    startDateStr,
    endDateStr,
  );

  // Live validation-job stream — drives the "Validation in progress" banner.
  const { hasActiveJobs } = useValidationJobs(user?.uid);

  useEffect(() => {
    async function fetchMetrics() {
      if (!user || !userProfile) {
        setLoading(false);
        return;
      }

      try {
        const data = await dashboardService.getOverviewMetrics(
          user.uid,
          role || "user",
          userProfile.businessId
        );
        setMetrics(data);
      } catch (error) {
        console.error("Error fetching dashboard metrics:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchMetrics();
  }, [user, userProfile, role]);

  const currentRole = role || "user";
  const isBusiness = currentRole === "business";
  const isEmployee = currentRole === "employee";
  const greeting = userProfile?.displayName
    ? `Welcome back, ${userProfile.displayName}`
    : "Welcome back";

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="headline-fun text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Loading your data...</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, index) => (
            <Card key={index} className="fun-surface overflow-hidden">
              <CardContent className="p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 w-24 rounded bg-gray-200" />
                  <div className="h-8 w-16 rounded bg-gray-200" />
                  <div className="h-3 w-32 rounded bg-gray-200" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="headline-fun text-2xl font-semibold tracking-tight">{greeting}</h1>
          <p className="text-muted-foreground">
            {isBusiness
              ? "Organization ESG overview and action priorities"
              : "Your sustainability overview"}
          </p>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          {!isBusiness && (
            <Button asChild>
              <Link href="/data-sources">
                <Info className="mr-2 h-4 w-4" />
                Data Sources Info
              </Link>
            </Button>
          )}
          <div className="flex items-center gap-2 rounded-2xl fun-surface px-4 py-2">
            <Leaf className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">
              {new Date().toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>

      {hasActiveJobs && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200">
          Validation in progress — your stats will update automatically.
        </div>
      )}

      {isBusiness ? (
        <WorkplaceOverviewCards />
      ) : (
        <PersonalDashboard
          metrics={metrics}
          activityHistory={activityHistory}
          role={isEmployee ? "employee" : "user"}
          hasWorkplace={Boolean(userProfile?.businessId)}
        />
      )}

      {isBusiness && (
        <Card className="fun-surface overflow-hidden border-primary/30">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">Need a full organization report?</p>
              <p className="text-xs text-muted-foreground">
                Export a detailed ESG PDF from the Reports section.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/dashboard/workplace/reports">
                Open Workplace Reports
                <Building2 className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
