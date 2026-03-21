"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/context/auth-context";
import { dashboardService } from "@/lib/services/dashboard-service";
import { StatCard } from "@/components/dashboard/stat-card";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import { CategoryCard } from "@/components/dashboard/category-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardMetrics } from "@/types/types";
import {
  CloudOff,
  DollarSign,
  Users,
  Zap,
  Droplets,
  Recycle,
  Bus,
  Leaf,
  TrendingUp,
  Award,
  Flame,
} from "lucide-react";

export default function DashboardPage() {
  const { user, userProfile, role } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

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

  const isBusiness = role === "business";
  const greeting = userProfile?.displayName
    ? `Welcome back, ${userProfile.displayName}`
    : "Welcome back";

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Loading your data...</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="fun-surface overflow-hidden">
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{greeting}</h1>
          <p className="text-muted-foreground">
            {isBusiness
              ? "Here's your company's environmental impact this month"
              : "Here's your environmental impact this month"}
          </p>
        </div>
        <div className="hidden items-center gap-2 rounded-2xl fun-surface px-4 py-2 sm:flex">
          <Leaf className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">
            {new Date().toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* Category cards (reference image style) */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <CategoryCard
          title="Energy"
          subtitle="Report status"
          value={`${userProfile?.stats?.categoryStats?.energy?.completed || 0}`}
          icon={<Zap className="h-4 w-4 text-white" />}
          gradient="amber"
        />
        <CategoryCard
          title="Water"
          subtitle="Report status"
          value={`${userProfile?.stats?.categoryStats?.water?.completed || 0}`}
          icon={<Droplets className="h-4 w-4 text-white" />}
          gradient="blue"
        />
        <CategoryCard
          title="Waste"
          subtitle="Report status"
          value={`${userProfile?.stats?.categoryStats?.waste?.completed || 0}`}
          icon={<Recycle className="h-4 w-4 text-white" />}
          gradient="green"
        />
        <CategoryCard
          title="Transport"
          subtitle="Report status"
          value={`${userProfile?.stats?.categoryStats?.transport?.completed || 0}`}
          icon={<Bus className="h-4 w-4 text-white" />}
          gradient="rose"
        />
      </div>

      {/* Main stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="CO₂ Saved"
          value={`${metrics?.totalCO2Saved?.toFixed(1) || "0"} kg`}
          subtitle={isBusiness ? "Total across all employees" : "Your personal impact"}
          icon={<CloudOff className="h-6 w-6" />}
          trend={metrics?.co2Trend}
          variant="green"
        />

        {isBusiness ? (
          <StatCard
            title="CO₂ Per Employee"
            value={`${metrics?.co2PerEmployee?.toFixed(1) || "0"} kg`}
            subtitle="Average per team member"
            icon={<Users className="h-6 w-6" />}
            variant="blue"
          />
        ) : (
          <StatCard
            title="Current Streak"
            value={`${userProfile?.stats?.currentStreak || 0} days`}
            subtitle={`Longest: ${userProfile?.stats?.longestStreak || 0} days`}
            icon={<Flame className="h-6 w-6" />}
            variant="blue"
          />
        )}

        <StatCard
          title="Monthly Savings"
          value={`$${metrics?.monthlySavings?.toFixed(2) || "0.00"}`}
          subtitle="Saved using GreenHabits"
          icon={<DollarSign className="h-6 w-6" />}
          trend={metrics?.savingsTrend}
          variant="amber"
        />

        {isBusiness ? (
          <StatCard
            title="Active Employees"
            value={metrics?.activeEmployees || 0}
            subtitle={`${metrics?.totalHabitsCompleted || 0} habits this month`}
            icon={<Users className="h-6 w-6" />}
            variant="rose"
          />
        ) : (
          <StatCard
            title="Total Points"
            value={userProfile?.stats?.totalPoints || 0}
            subtitle={`Level ${userProfile?.stats?.level || 1}`}
            icon={<Award className="h-6 w-6" />}
            variant="rose"
          />
        )}
      </div>

      {/* Bottom section: Progress + Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Progress ring card */}
        <Card className="fun-surface relative overflow-hidden float-lift">
          <CardHeader>
            <CardTitle className="text-lg">Overall Progress</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6">
            <div className="text-primary">
              <ProgressRing
                value={Math.min(
                  ((metrics?.totalHabitsCompleted || 0) / 30) * 100,
                  100
                )}
                size={140}
                color="currentColor"
                label="Monthly Goal"
                sublabel={`${metrics?.totalHabitsCompleted || 0} / 30 habits`}
              />
            </div>
            <div className="grid w-full grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">
                  {(userProfile?.stats?.carbonSaved || 0).toFixed(1)}
                </p>
                <p className="text-xs text-muted-foreground">Total CO₂ (kg)</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-chart-2">
                  {userProfile?.stats?.waterSaved || 0}
                </p>
                <p className="text-xs text-muted-foreground">Water saved (L)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Habits completed breakdown */}
        <Card className="fun-surface relative overflow-hidden float-lift lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">
              {isBusiness ? "Employee Activity" : "Your Activity"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Category breakdown */}
              {["water", "energy", "waste", "transport"].map((category) => {
                const catStats =
                  userProfile?.stats?.categoryStats?.[category] || {
                    completed: 0,
                    points: 0,
                  };
                const totalCompleted =
                  userProfile?.stats?.completedHabits || 1;
                const percentage = Math.round(
                  (catStats.completed / Math.max(totalCompleted, 1)) * 100
                );

                const colorMap: Record<string, string> = {
                  water: "bg-chart-2",
                  energy: "bg-chart-3",
                  waste: "bg-primary",
                  transport: "bg-chart-4",
                };

                const iconMap: Record<string, React.ReactNode> = {
                  water: <Droplets className="h-4 w-4 text-chart-2" />,
                  energy: <Zap className="h-4 w-4 text-chart-3" />,
                  waste: <Recycle className="h-4 w-4 text-primary" />,
                  transport: <Bus className="h-4 w-4 text-chart-4" />,
                };

                return (
                  <div key={category} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {iconMap[category]}
                        <span className="text-sm font-medium capitalize">
                          {category}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">
                          {catStats.completed} completed
                        </span>
                        <span className="text-xs font-medium text-muted-foreground">
                          {catStats.points} pts
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-primary/10">
                      <div
                        className={`h-full rounded-full ${colorMap[category]} transition-all duration-700 shadow-sm`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {/* Quick stats */}
              <div className="mt-6 grid grid-cols-3 gap-4 rounded-3xl bg-primary/10 p-5 backdrop-blur-md">
                <div className="text-center">
                  <p className="text-xl font-bold text-primary">
                    {userProfile?.stats?.completedHabits || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Total habits</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-primary">
                    {(userProfile?.stats?.treesPlanted || 0).toFixed(1)}
                  </p>
                  <p className="text-xs text-muted-foreground">Trees planted</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-primary">
                    <TrendingUp className="mx-auto h-5 w-5" />
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Level {userProfile?.stats?.level || 1}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
