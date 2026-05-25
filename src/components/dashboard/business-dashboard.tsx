"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, Leaf, Star, Users } from "lucide-react";
import { useAuth } from "@/lib/context/auth-context";
import { useBusinessAggregates } from "@/lib/dashboard/useBusinessAggregates";
import { useValidationActivity } from "@/lib/dashboard/useValidationActivity";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const formatRelative = (date: Date | null): string => {
  if (!date) return "just now";
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) return "just now";
  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString();
};

function StatGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <Card key={i} className="fun-surface overflow-hidden">
          <CardContent className="p-6">
            <div className="animate-pulse space-y-3">
              <div className="h-4 w-24 rounded bg-muted/60" />
              <div className="h-8 w-20 rounded bg-muted/60" />
              <div className="h-3 w-32 rounded bg-muted/60" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function BusinessDashboard() {
  const { userProfile } = useAuth();
  const businessId = userProfile?.businessId ?? null;
  const aggregates = useBusinessAggregates(businessId);
  const activity = useValidationActivity(businessId, 10);

  if (!businessId) {
    return (
      <Card className="fun-surface overflow-hidden border-primary/30">
        <CardHeader>
          <CardTitle className="text-lg">Set up your business profile</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Link your account to a business to start seeing live aggregate
            metrics and validated employee activity.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (aggregates.error || activity.error) {
    return (
      <Card className="fun-surface overflow-hidden border-destructive/40">
        <CardHeader>
          <CardTitle className="text-lg">Could not load live data</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            We hit a problem loading your business metrics. Please refresh or
            try again shortly.
          </p>
        </CardContent>
      </Card>
    );
  }

  const stats = aggregates.stats;
  const showStatsSkeleton = aggregates.loading && !stats;

  return (
    <div className="space-y-6">
      {showStatsSkeleton ? (
        <StatGridSkeleton />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="CO₂ Saved"
            value={`${(stats?.totalCO2Saved ?? 0).toFixed(1)} kg`}
            subtitle="All-time aggregate"
            icon={<Leaf className="h-6 w-6" />}
            variant="green"
          />
          <StatCard
            title="Points Earned"
            value={stats?.totalPointsEarned ?? 0}
            subtitle="Employee impact"
            icon={<Star className="h-6 w-6" />}
            variant="teal"
          />
          <StatCard
            title="Habits Completed"
            value={stats?.totalHabitsCompleted ?? 0}
            subtitle="Validated tasks"
            icon={<CheckCircle className="h-6 w-6" />}
            variant="blue"
          />
          <StatCard
            title="Active Employees"
            value={stats?.activeEmployees ?? 0}
            subtitle="Contributing this cycle"
            icon={<Users className="h-6 w-6" />}
            variant="amber"
          />
        </div>
      )}

      <Card className="fun-surface overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg">Recent Validated Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {activity.loading && activity.jobs.length === 0 ? (
            <ul className="space-y-2">
              {[0, 1, 2].map((i) => (
                <li
                  key={i}
                  className="h-12 animate-pulse rounded-xl bg-muted/40"
                />
              ))}
            </ul>
          ) : activity.jobs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No validated activity yet. Approved task submissions will appear
              here in real time.
            </p>
          ) : (
            <ul className="space-y-2">
              <AnimatePresence initial={false}>
                {activity.jobs.map((job) => (
                  <motion.li
                    key={job.id}
                    layout
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-2 rounded-xl border border-border/40 bg-muted/10 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">
                        {job.userDisplayName || "Employee"}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {job.taskTitle || "completed a task"}
                      </span>
                      {job.category && (
                        <Badge variant="secondary" className="capitalize">
                          {job.category}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-medium text-primary">
                        {job.co2SavedKg.toFixed(1)} kg CO₂
                      </span>
                      <span>{formatRelative(job.validatedAt)}</span>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
