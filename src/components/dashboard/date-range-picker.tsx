"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onApply?: () => void;
}

const presets = [
  { label: "This Month", getValue: () => getThisMonthRange() },
  { label: "Last Month", getValue: () => getLastMonthRange() },
  { label: "Last Quarter", getValue: () => getLastQuarterRange() },
  { label: "This Year", getValue: () => getThisYearRange() },
];

function getThisMonthRange() {
  const now = new Date();
  const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const end = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${lastDay}`;
  return { start, end };
}

function getLastMonthRange() {
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const start = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(prev.getFullYear(), prev.getMonth() + 1, 0).getDate();
  const end = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}-${lastDay}`;
  return { start, end };
}

function getLastQuarterRange() {
  const now = new Date();
  const currentQuarter = Math.floor(now.getMonth() / 3);
  const prevQuarterStart = new Date(now.getFullYear(), (currentQuarter - 1) * 3, 1);
  const prevQuarterEnd = new Date(now.getFullYear(), currentQuarter * 3, 0);
  const start = `${prevQuarterStart.getFullYear()}-${String(prevQuarterStart.getMonth() + 1).padStart(2, "0")}-01`;
  const end = `${prevQuarterEnd.getFullYear()}-${String(prevQuarterEnd.getMonth() + 1).padStart(2, "0")}-${prevQuarterEnd.getDate()}`;
  return { start, end };
}

function getThisYearRange() {
  const now = new Date();
  const start = `${now.getFullYear()}-01-01`;
  const end = `${now.getFullYear()}-12-31`;
  return { start, end };
}

export function DateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onApply,
}: DateRangePickerProps) {
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const handlePreset = (preset: typeof presets[0]) => {
    const { start, end } = preset.getValue();
    onStartDateChange(start);
    onEndDateChange(end);
    setActivePreset(preset.label);
  };

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.label}
            variant={activePreset === preset.label ? "default" : "outline"}
            size="sm"
            onClick={() => handlePreset(preset)}
            className={
              activePreset === preset.label
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : ""
            }
          >
            {preset.label}
          </Button>
        ))}
      </div>

      {/* Custom dates */}
      <div className="flex items-end gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="start-date" className="text-xs font-medium">
            Start Date
          </Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => {
                onStartDateChange(e.target.value);
                setActivePreset(null);
              }}
              className="pl-10"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="end-date" className="text-xs font-medium">
            End Date
          </Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="end-date"
              type="date"
              value={endDate}
              onChange={(e) => {
                onEndDateChange(e.target.value);
                setActivePreset(null);
              }}
              className="pl-10"
            />
          </div>
        </div>
        {onApply && (
          <Button
            onClick={onApply}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Apply
          </Button>
        )}
      </div>
    </div>
  );
}
