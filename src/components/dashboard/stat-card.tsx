"use client";

import { ReactNode } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  trend?: number;
  trendLabel?: string;
  variant?: "default" | "green" | "blue" | "amber" | "rose" | "teal";
}

const variantStyles = {
  default: {
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
  },
  green: {
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
  },
  blue: {
    iconBg: "bg-chart-2/15",
    iconColor: "text-chart-2",
  },
  amber: {
    iconBg: "bg-chart-3/15",
    iconColor: "text-chart-3",
  },
  rose: {
    iconBg: "bg-chart-4/15",
    iconColor: "text-chart-4",
  },
  teal: {
    iconBg: "bg-chart-5/15",
    iconColor: "text-chart-5",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendLabel,
  variant = "default",
}: StatCardProps) {
  const styles = variantStyles[variant];

  return (
    <Card className="fun-surface relative overflow-hidden float-lift">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${styles.iconBg}`}
          >
            <div className={styles.iconColor}>{icon}</div>
          </div>
        </div>

        {trend !== undefined && (
          <div className="mt-4 flex items-center gap-1.5 text-sm">
            {trend > 0 ? (
              <span className="flex items-center gap-1 text-primary">
                <TrendingUp className="h-4 w-4" />
                +{trend.toFixed(1)}%
              </span>
            ) : trend < 0 ? (
              <span className="flex items-center gap-1 text-chart-4">
                <TrendingDown className="h-4 w-4" />
                {trend.toFixed(1)}%
              </span>
            ) : (
              <span className="flex items-center gap-1 text-muted-foreground">
                <Minus className="h-4 w-4" />
                0%
              </span>
            )}
            <span className="text-muted-foreground">
              {trendLabel || "vs last month"}
            </span>
          </div>
        )}
      </CardContent>

      {/* Decorative gradient */}
      <div
        className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${
          variant === "green"
            ? "from-primary/50 to-primary"
            : variant === "blue"
              ? "from-chart-2/50 to-chart-2"
              : variant === "amber"
                ? "from-chart-3/50 to-chart-3"
                : variant === "rose"
                  ? "from-chart-4/50 to-chart-4"
                  : variant === "teal"
                    ? "from-chart-5/50 to-chart-5"
                  : "from-muted to-muted-foreground/30"
        }`}
      />
    </Card>
  );
}
