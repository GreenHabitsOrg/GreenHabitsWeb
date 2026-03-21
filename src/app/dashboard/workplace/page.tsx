"use client";

import Link from "next/link";
import {
  scopeEmissionsMock,
  workplaceAlertsMock,
  workplaceOverviewMock,
} from "@/lib/services/dashboard-mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import { Scope3EmissionsChart } from "@/components/dashboard/scope3-emissions-chart";
import { CloudOff, Leaf, TrendingUp, AlertTriangle, Zap, Info } from "lucide-react";

export default function WorkplaceOverviewPage() {
  const totalScope = scopeEmissionsMock.reduce(
    (sum, m) => sum + m.scope3,
    0
  );
  const scope3TrendData = scopeEmissionsMock.map((item) => ({
    month: item.month,
    value: item.scope3,
  }));

  const netZeroProgress = Math.max(
    0,
    Math.min(
      ((workplaceOverviewMock.totalCarbonFootprintTons -
        (workplaceOverviewMock.netZero.currentTons -
          workplaceOverviewMock.netZero.targetTons)) /
        workplaceOverviewMock.totalCarbonFootprintTons) *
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
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link href="/data-sources">
            <Info className="mr-2 h-5 w-5" />
            Data Sources Info
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Carbon Footprint"
          value={`${workplaceOverviewMock.totalCarbonFootprintTons.toFixed(1)} tCO₂e`}
          subtitle="Current cycle"
          icon={<CloudOff className="h-6 w-6" />}
          variant="green"
        />
        <StatCard
          title="ESG Score"
          value={`${workplaceOverviewMock.overallEsgScore}/100`}
          subtitle={`+${workplaceOverviewMock.esgTrendPercent}% YoY`}
          icon={<TrendingUp className="h-6 w-6" />}
          variant="blue"
        />
        <StatCard
          title="Renewable Share"
          value={`${workplaceOverviewMock.renewableEnergyPercent}%`}
          subtitle="Energy mix"
          icon={<Zap className="h-6 w-6" />}
          variant="amber"
        />
        <StatCard
          title="Target Year"
          value={workplaceOverviewMock.netZero.targetYear}
          subtitle="Net-zero objective"
          icon={<Leaf className="h-6 w-6" />}
          variant="teal"
        />
      </div>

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
              value={workplaceOverviewMock.renewableEnergyPercent}
              size={160}
              color="currentColor"
              label="Renewable"
              sublabel={`${workplaceOverviewMock.renewableEnergyPercent}%`}
            />
            <p className="text-xs text-muted-foreground">
              Fossil share {workplaceOverviewMock.energy.fossilPercent}%
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="fun-surface overflow-hidden lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Net-Zero Progress Tracker</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-3 w-full overflow-hidden rounded-full bg-primary/10">
              <div className="h-full rounded-full bg-primary" style={{ width: `${netZeroProgress}%` }} />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
              <span>{workplaceOverviewMock.netZero.currentTons.toFixed(1)} tCO₂e current</span>
              <span>{workplaceOverviewMock.netZero.targetTons} tCO₂e target</span>
            </div>
          </CardContent>
        </Card>

        <Card className="fun-surface overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Key Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {workplaceAlertsMock.map((alert) => (
              <div key={alert.id} className="rounded-lg border border-border/50 p-3">
                <p className="mb-1 inline-flex items-center gap-1 text-xs font-semibold uppercase text-chart-5">
                  <AlertTriangle className="h-3 w-3" />
                  {alert.severity}
                </p>
                <p className="text-xs text-muted-foreground">{alert.message}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
