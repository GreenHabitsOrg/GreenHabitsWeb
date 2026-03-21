"use client";

import { ReactNode } from "react";

interface CategoryCardProps {
  title: string;
  subtitle?: string;
  value: string;
  icon: ReactNode;
  gradient: "green" | "blue" | "amber" | "rose" | "teal" | "purple";
}

const gradientStyles = {
  green: "from-green-500 to-emerald-600",
  blue: "from-blue-500 to-cyan-600",
  amber: "from-amber-400 to-orange-500",
  rose: "from-rose-400 to-pink-500",
  teal: "from-teal-500 to-cyan-600",
  purple: "from-purple-500 to-indigo-600",
};

export function CategoryCard({
  title,
  subtitle,
  value,
  icon,
  gradient,
}: CategoryCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradientStyles[gradient]} px-5 py-4 text-white shadow-lg transition-transform hover:scale-[1.02]`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
              {icon}
            </div>
            <h3 className="text-sm font-bold">{title}</h3>
          </div>
          {subtitle && (
            <p className="text-xs text-white/80">{subtitle}</p>
          )}
        </div>
        <span className="text-lg font-bold">{value}</span>
      </div>

      {/* Decorative circles */}
      <div className="pointer-events-none absolute -bottom-2 -right-2 h-16 w-16 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -top-4 right-8 h-12 w-12 rounded-full bg-white/5" />
    </div>
  );
}
