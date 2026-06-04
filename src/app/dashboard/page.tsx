"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/context/auth-context";
import { dashboardService } from "@/lib/services/dashboard-service";
import { userService } from "@/lib/services/user-client-service";
import { StatCard } from "@/components/dashboard/stat-card";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import { ActivityCalendar } from "@/components/dashboard/activity-calendar";
import { BusinessDashboard } from "@/components/dashboard/business-dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { DashboardMetrics } from "@/types/types";
import { isAdminRole } from "@/types/types";
import {
  CloudOff,
  Leaf,
  TrendingUp,
  Award,
  Flame,
  Building2,
  ArrowUpRight,
  Info,
} from "lucide-react";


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
          subtitle="This month"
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
          title="Eco Points"
          value={userProfile?.stats?.availablePoints || 0}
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
            <ActivityCalendar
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
  const [activityHistory, setActivityHistory] = useState<Array<{ date: string; [key: string]: unknown }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const uid = user?.uid;

    if (!uid) {
      setLoading(false);
      return;
    }

    // Business admins see <BusinessDashboard /> which has its own live
    // listeners; nothing to subscribe to here.
    if (isAdminRole(role)) {
      setLoading(false);
      return;
    }

    const userId: string = uid;
    const businessId = userProfile?.businessId;

    async function recomputeMetrics() {
      try {
        const data = await dashboardService.getOverviewMetrics(
          userId,
          role || "user",
          businessId
        );
        setMetrics(data);

        const today = new Date();
        const startDate = new Date();
        startDate.setDate(today.getDate() - 365);

        const historyStats = await userService.getUserDashboardStats(
          userId,
          startDate.toISOString().split("T")[0],
          today.toISOString().split("T")[0]
        );
        setActivityHistory(historyStats.completions || []);
      } catch (error) {
        console.error("Error fetching dashboard metrics:", error);
      } finally {
        setLoading(false);
      }
    }

    // Live subscription: any change to the user's task completions (e.g. a
    // task completed on mobile) re-runs the metric computation so the cards
    // and activity grid stay in sync without a manual refresh.
    const completionsRef = collection(db, "users", userId, "taskCompletions");
    const unsubscribe = onSnapshot(
      completionsRef,
      () => {
        void recomputeMetrics();
      },
      (error) => {
        console.error("Error subscribing to task completions:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user?.uid, userProfile?.businessId, role]);

  const currentRole = role || "user";
  const isBusiness = isAdminRole(currentRole);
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

      {isBusiness ? (
        <BusinessDashboard />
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
