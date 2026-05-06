"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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

const EMPTY_BUSINESS_OVERVIEW: WorkplaceOverviewData = {
  totalCarbonFootprintTons: 0,
  renewableEnergyPercent: 0,
  overallEsgScore: 0,
  esgTrendPercent: 0,
  energy: {
    totalKwh: 0,
    renewablePercent: 0,
    fossilPercent: 0,
    efficiencyInitiatives: 0,
  },
  waste: {
    totalWasteTons: 0,
    recyclingRatePercent: 0,
    hazardousWasteTons: 0,
  },
  water: {
    consumedM3: 0,
    recycledM3: 0,
    stressedAreaImpact: "N/A",
  },
  biodiversity: {
    landUseHectares: 0,
    ecosystemImpact: "N/A",
  },
  netZero: {
    currentTons: 0,
    targetTons: 0,
    targetYear: new Date().getFullYear(),
  },
  alerts: [],
  scopeEmissions: [],
  source: "firestore",
};

export default function WorkplaceOverviewPage() {
  const { user, userProfile, role } = useAuth();
  const [overview, setOverview] = useState<WorkplaceOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [inviteUsername, setInviteUsername] = useState("");
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [inviteSuccess, setInviteSuccess] = useState("");

  useEffect(() => {
    async function load() {
      // Under new arch: business owners have businessId=null; their uid IS the businessId.
      const resolvedBusinessId =
        userProfile?.businessId ?? (role === "business" ? userProfile?.uid : null);

      if (!resolvedBusinessId) {
        if (role === "business") {
          setOverview(EMPTY_BUSINESS_OVERVIEW);
        }
        setLoading(false);
        return;
      }
      try {
        const idToken = await user?.getIdToken();
        if (!idToken) {
          throw new Error("Missing auth token");
        }

        const response = await fetch(
          `/api/workplace/overview?businessId=${encodeURIComponent(resolvedBusinessId)}`,
          {
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch workplace overview");
        }

        const data = (await response.json()) as WorkplaceOverviewData;
        setOverview(data);
      } catch (err) {
        console.error("Failed to load workplace overview:", err);
        if (role === "business") {
          setOverview(EMPTY_BUSINESS_OVERVIEW);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, userProfile?.businessId, userProfile?.uid, role]);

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

  const handleSendInvite = async () => {
    const username = inviteUsername.trim();
    setInviteError("");
    setInviteSuccess("");

    if (!username) {
      setInviteError("Enter a username to send an invite.");
      return;
    }

    // Business owners: businessId is null; their uid IS the businessId.
    const resolvedBusinessId =
      userProfile?.businessId ?? (role === "business" ? userProfile?.uid : null);

    if (!resolvedBusinessId || !user?.uid) {
      setInviteError("Business context is missing. Please refresh and try again.");
      return;
    }

    setInviteLoading(true);
    try {
      const idToken = await user.getIdToken();

      // Use Admin SDK-backed search to avoid security rule violations on the users collection
      const searchRes = await fetch(
        `/api/users/search?displayName=${encodeURIComponent(username)}`,
        { headers: { Authorization: `Bearer ${idToken}` } }
      );
      if (!searchRes.ok) throw new Error("User search failed. Please try again.");
      const { user: foundUser } = (await searchRes.json()) as {
        user: { uid: string; displayName: string; businessId?: string | null } | null;
      };

      if (!foundUser) {
        setInviteError(`User "${username}" was not found.`);
        return;
      }

      if (foundUser.businessId === resolvedBusinessId) {
        setInviteError("This user is already linked to your workplace.");
        return;
      }

      const response = await fetch("/api/workplace/invites", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          businessId: resolvedBusinessId,
          targetUid: foundUser.uid,
          role: "employee",
        }),
      });

      if (!response.ok) {
        const body = (await response.json()) as { error?: string };
        throw new Error(body.error || "Failed to create invite");
      }

      setInviteSuccess(`Invite sent to ${username}.`);
      setInviteUsername("");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to send invite.";
      setInviteError(message);
    } finally {
      setInviteLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="headline-fun text-2xl font-semibold tracking-tight">Workplace Overview</h1>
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

      <Card className="fun-surface overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg">Invite Employee</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Send an invite to an employee account using their username.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Enter username"
              value={inviteUsername}
              onChange={(e) => setInviteUsername(e.target.value)}
            />
            <Button
              onClick={handleSendInvite}
              disabled={inviteLoading || !inviteUsername.trim()}
              className="sm:w-auto"
            >
              {inviteLoading ? "Sending..." : "Send Invite"}
            </Button>
          </div>
          {inviteError && (
            <p className="text-sm text-destructive">{inviteError}</p>
          )}
          {inviteSuccess && (
            <p className="text-sm text-primary">{inviteSuccess}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
