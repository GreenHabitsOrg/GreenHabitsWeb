"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/context/auth-context";
import { getWorkplaceOverview } from "@/lib/services/aggregation-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import { Scope3EmissionsChart } from "@/components/dashboard/scope3-emissions-chart";
import type { WorkplaceOverviewData } from "@/types/types";
import {
  CloudOff,
  Leaf,
  TrendingUp,
  AlertTriangle,
  Zap,
  Info,
  Loader2,
} from "lucide-react";

export default function WorkplaceOverviewPage() {
  const { userProfile } = useAuth();
  const [overview, setOverview] = useState<WorkplaceOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!userProfile?.businessId) {
        setLoading(false);
        return;
      }
      try {
        const data = await getWorkplaceOverview(userProfile.businessId);
        setOverview(data);
      } catch (err) {
        console.error("Failed to load workplace overview:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [userProfile?.businessId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Workplace Overview</h1>
        <p className="text-muted-foreground">
          No workplace linked to your account. An organization must invite you first.
        </p>
      </div>
    );
  }

  const scope3TrendData = overview.scopeEmissions.map((item) => ({
    month: item.month,
    value: item.scope3,
  }));

  const totalScope = overview.scopeEmissions.reduce((s, m) => s + m.scope3, 0);

  const netZeroProgress = Math.max(
    0,
    Math.min(
      ((overview.totalCarbonFootprintTons -
        (overview.netZero.currentTons - overview.netZero.targetTons)) /
        Math.max(overview.totalCarbonFootprintTons, 1)) *
        100,
      100
    )
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Workplace Overview</h1>
          <p className="text-muted-foreground">
            Organization sustainability and ESG performance snapshot
          </p>
        </div>
        <div className="flex items-center gap-2">
          {overview.source === "mock" && (
            <Badge variant="secondary" className="text-xs">Demo data</Badge>
          )}
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="/data-sources">
              <Info className="mr-2 h-5 w-5" />
              Data Sources Info
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Carbon Footprint"
          value={`${overview.totalCarbonFootprintTons.toFixed(1)} tCO₂e`}
          subtitle="Current cycle"
          icon={<CloudOff className="h-6 w-6" />}
          variant="green"
        />
        <StatCard
          title="ESG Score"
          value={`${overview.overallEsgScore}/100`}
          subtitle={`${overview.esgTrendPercent > 0 ? "+" : ""}${overview.esgTrendPercent}% YoY`}
          icon={<TrendingUp className="h-6 w-6" />}
          variant="blue"
        />
        <StatCard
          title="Renewable Share"
          value={`${overview.renewableEnergyPercent}%`}
          subtitle="Energy mix"
          icon={<Zap className="h-6 w-6" />}
          variant="amber"
        />
        <StatCard
          title="Net-Zero Target"
          value={overview.netZero.targetYear}
          subtitle="Objective year"
          icon={<Leaf className="h-6 w-6" />}
          variant="teal"
        />
      </div>

      {/* Scope 3 Chart + Renewable Gauge */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="fun-surface overflow-hidden lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Scope 3 Emissions Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <Scope3EmissionsChart data={scope3TrendData} />
            <div className="mt-3 text-xs text-muted-foreground">
              6-month Scope 3 aggregate: {totalScope.toFixed(1)} tCO₂e
            </div>
          </CardContent>
        </Card>

        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Renewable Gauge</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-2 pt-2">
            <ProgressRing
              value={overview.renewableEnergyPercent}
              size={160}
              color="currentColor"
              label="Renewable"
              sublabel={`${overview.renewableEnergyPercent}%`}
            />
            <p className="text-xs text-muted-foreground">
              Fossil share {overview.energy.fossilPercent}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Resource Metrics */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Energy Consumption</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Total energy: {overview.energy.totalKwh.toLocaleString()} kWh</p>
            <p>Renewable: {overview.energy.renewablePercent}%</p>
            <p>Efficiency initiatives: {overview.energy.efficiencyInitiatives}</p>
          </CardContent>
        </Card>

        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Waste Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Total waste: {overview.waste.totalWasteTons} tons</p>
            <p>Recycling rate: {overview.waste.recyclingRatePercent}%</p>
            <p>Hazardous waste: {overview.waste.hazardousWasteTons} tons</p>
          </CardContent>
        </Card>

        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Water & Biodiversity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Water consumed: {overview.water.consumedM3.toLocaleString()} m³</p>
            <p>Water recycled: {overview.water.recycledM3.toLocaleString()} m³</p>
            <p>Ecosystem impact: {overview.biodiversity.ecosystemImpact}</p>
          </CardContent>
        </Card>
      </div>

      {/* Net-Zero Tracker + Alerts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="fun-surface overflow-hidden lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Net-Zero Progress Tracker</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Current emissions</span>
                <span className="font-medium">{overview.netZero.currentTons.toFixed(1)} tCO₂e</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-primary/10">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${netZeroProgress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Target: {overview.netZero.targetTons} tCO₂e</span>
                <span>Goal year: {overview.netZero.targetYear}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Key Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {overview.alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active alerts.</p>
            ) : (
              overview.alerts.map((alert) => (
                <div key={alert.id} className="rounded-lg border border-border/50 p-3">
                  <p className="mb-1 inline-flex items-center gap-1 text-xs font-semibold uppercase text-chart-5">
                    <AlertTriangle className="h-3 w-3" />
                    {alert.severity}
                  </p>
                  <p className="text-xs text-muted-foreground">{alert.message}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
