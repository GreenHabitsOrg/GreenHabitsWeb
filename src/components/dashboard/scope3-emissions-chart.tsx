"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Scope3ChartPoint = {
  month: string;
  value: number;
};

export function Scope3EmissionsChart({
  data,
}: {
  data: Scope3ChartPoint[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            className="fill-muted-foreground text-xs"
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            className="fill-muted-foreground text-xs"
            tickFormatter={(value) => `${value}`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "0.75rem",
              border: "1px solid hsl(var(--border))",
              backgroundColor: "hsl(var(--background))",
            }}
            formatter={(value: unknown) => [`${Number(value).toFixed(1)} kg CO₂`, "Scope 3"]}
            labelStyle={{ color: "hsl(var(--muted-foreground))" }}
          />
          <Line
            type="linear"
            dataKey="value"
            stroke="hsl(var(--chart-5))"
            strokeWidth={3}
            connectNulls
            strokeLinecap="round"
            strokeLinejoin="round"
            dot={{ r: 4, strokeWidth: 2, fill: "hsl(var(--chart-5))" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
