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
  variant?: "default" | "green" | "blue" | "amber" | "rose";
}

const variantStyles = {
  default: {
    iconBg: "bg-gray-100",
    iconColor: "text-gray-600",
  },
  green: {
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
  },
  blue: {
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
  },
  amber: {
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
  },
  rose: {
    iconBg: "bg-rose-100",
    iconColor: "text-rose-600",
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
    <Card className="relative overflow-hidden border-0 shadow-md transition-all hover:shadow-lg">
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
              <span className="flex items-center gap-1 text-green-600">
                <TrendingUp className="h-4 w-4" />
                +{trend.toFixed(1)}%
              </span>
            ) : trend < 0 ? (
              <span className="flex items-center gap-1 text-rose-600">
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
            ? "from-green-400 to-emerald-500"
            : variant === "blue"
              ? "from-blue-400 to-cyan-500"
              : variant === "amber"
                ? "from-amber-400 to-orange-500"
                : variant === "rose"
                  ? "from-rose-400 to-pink-500"
                  : "from-gray-300 to-gray-400"
        }`}
      />
    </Card>
  );
}
