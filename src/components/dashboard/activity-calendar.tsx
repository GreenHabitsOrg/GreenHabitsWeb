"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Leaf, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type Completion = {
  date: string;
  taskId?: string;
  co2?: number;
  points?: number;
  title?: string;
  category?: string;
  [key: string]: unknown;
};

interface ActivityCalendarProps {
  activityHistory?: Completion[];
  totalTasks: number;
}

const CATEGORY_EMOJI: Record<string, string> = {
  transport: "🚲",
  food: "🥗",
  energy: "⚡",
  water: "💧",
  shopping: "🛍️",
  waste: "♻️",
  social: "🤝",
  nature: "🌿",
};

function getEmoji(category?: string): string {
  return CATEGORY_EMOJI[(category ?? "").toLowerCase()] ?? "🌱";
}

function toLocalDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function ActivityCalendar({
  activityHistory = [],
  totalTasks,
}: ActivityCalendarProps) {
  const todayDate = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const todayStr = useMemo(() => toLocalDateStr(todayDate), [todayDate]);

  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth());
  const [openDateStr, setOpenDateStr] = useState<string | null>(null);

  const completionsByDate = useMemo(() => {
    const map = new Map<string, Completion[]>();
    activityHistory.forEach((item) => {
      const key = item.date.split("T")[0];
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    });
    return map;
  }, [activityHistory]);

  const { calendarDays, monthLabel, monthStats } = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const lastOfMonth = new Date(viewYear, viewMonth + 1, 0);

    const label = firstOfMonth.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    type CalDay = {
      date: Date;
      dateStr: string;
      day: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isFuture: boolean;
      completions: Completion[];
    };

    const days: CalDay[] = [];
    const leadingDays = firstOfMonth.getDay();

    for (let i = leadingDays - 1; i >= 0; i--) {
      const date = new Date(viewYear, viewMonth, -i);
      const dateStr = toLocalDateStr(date);
      days.push({ date, dateStr, day: date.getDate(), isCurrentMonth: false, isToday: false, isFuture: false, completions: [] });
    }

    for (let d = 1; d <= lastOfMonth.getDate(); d++) {
      const date = new Date(viewYear, viewMonth, d);
      const dateStr = toLocalDateStr(date);
      days.push({
        date,
        dateStr,
        day: d,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
        isFuture: date > todayDate,
        completions: completionsByDate.get(dateStr) ?? [],
      });
    }

    const totalCells = Math.ceil(days.length / 7) * 7;
    let trail = 1;
    while (days.length < totalCells) {
      const date = new Date(viewYear, viewMonth + 1, trail++);
      const dateStr = toLocalDateStr(date);
      days.push({ date, dateStr, day: date.getDate(), isCurrentMonth: false, isToday: false, isFuture: false, completions: [] });
    }

    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
    let taskCount = 0;
    let activeDays = 0;
    completionsByDate.forEach((comps, key) => {
      if (key.startsWith(prefix)) {
        taskCount += comps.length;
        activeDays++;
      }
    });

    return { calendarDays: days, monthLabel: label, monthStats: { taskCount, activeDays } };
  }, [viewYear, viewMonth, completionsByDate, todayStr, todayDate]);

  const isCurrentMonthView =
    viewMonth === todayDate.getMonth() && viewYear === todayDate.getFullYear();

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
    setOpenDateStr(null);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
    setOpenDateStr(null);
  }

  return (
    <div className="space-y-4">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-xl hover:bg-primary/10 hover:text-primary"
            onClick={prevMonth}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[148px] text-center text-sm font-semibold tracking-tight">
            {monthLabel}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-xl hover:bg-primary/10 hover:text-primary"
            onClick={nextMonth}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {!isCurrentMonthView && (
            <Button
              variant="outline"
              size="sm"
              className="h-7 rounded-xl border-primary/30 px-3 text-xs text-primary hover:bg-primary/10"
              onClick={() => { setViewYear(todayDate.getFullYear()); setViewMonth(todayDate.getMonth()); setOpenDateStr(null); }}
            >
              Today
            </Button>
          )}
          <div className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/70">{monthStats.activeDays}</span>
            <span>days</span>
            <span className="text-border">·</span>
            <span className="font-medium text-foreground/70">{monthStats.taskCount}</span>
            <span>tasks</span>
          </div>
        </div>
      </div>

      {/* ── Day-of-week labels ── */}
      <div className="grid grid-cols-7">
        {DAY_LABELS.map((d) => (
          <div
            key={d}
            className="py-1 text-center text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50"
          >
            {d}
          </div>
        ))}
      </div>

      {/* ── Calendar grid ── */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day) => {
          const hasActivity = day.isCurrentMonth && day.completions.length > 0;
          const isOpen = openDateStr === day.dateStr;
          const dots = Math.min(day.completions.length, 3);

          // ── Cell style logic ──
          // priority: open > hasActivity > isToday > future > normal
          let cellClass =
            "relative flex h-10 flex-col items-center justify-center rounded-xl text-[13px] transition-all duration-150 select-none";

          if (!day.isCurrentMonth) {
            cellClass += " text-muted-foreground/20 cursor-default";
          } else if (day.isFuture) {
            cellClass += " text-muted-foreground/35 cursor-default";
          } else if (isOpen) {
            // pressed / open state → light green
            cellClass += " cursor-pointer bg-primary/15 text-primary font-semibold ring-2 ring-primary/40";
          } else if (hasActivity) {
            // completed day → dark green
            cellClass += " cursor-pointer bg-primary text-primary-foreground font-semibold hover:bg-primary/80";
            if (day.isToday) cellClass += " ring-2 ring-white/60 ring-offset-1 ring-offset-primary";
          } else if (day.isToday) {
            // today, no tasks
            cellClass += " cursor-pointer font-bold text-primary hover:bg-primary/10";
          } else {
            cellClass += " cursor-pointer hover:bg-muted/70 text-foreground/80";
          }

          const cell = (
            <div className={cellClass}>
              <span className="leading-none">{day.day}</span>

              {/* dots for activity count */}
              {hasActivity && (
                <span className="mt-[3px] flex gap-[3px]">
                  {Array.from({ length: dots }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-[4px] w-[4px] rounded-full ${
                        isOpen ? "bg-primary/60" : "bg-white/70"
                      }`}
                    />
                  ))}
                </span>
              )}

              {/* today indicator when no tasks */}
              {day.isToday && !hasActivity && (
                <span className="mt-[3px] h-[4px] w-[4px] rounded-full bg-primary/60" />
              )}
            </div>
          );

          // non-interactive cells
          if (!day.isCurrentMonth || day.isFuture) {
            return <div key={day.dateStr}>{cell}</div>;
          }

          // interactive cells → popover
          const formattedLabel = new Date(viewYear, viewMonth, day.day).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          });

          const totalPts = day.completions.reduce((s, t) => s + (t.points ?? 0), 0);
          const totalCo2 = day.completions.reduce((s, t) => s + (t.co2 ?? 0), 0);

          return (
            <Popover
              key={day.dateStr}
              open={isOpen}
              onOpenChange={(open) => setOpenDateStr(open ? day.dateStr : null)}
            >
              <PopoverTrigger asChild>{cell}</PopoverTrigger>

              <PopoverContent
                className="w-72 overflow-hidden rounded-2xl border border-border/60 p-0 shadow-xl shadow-primary/10"
                side="top"
                align="center"
                sideOffset={8}
                collisionPadding={16}
                avoidCollisions
              >
                {/* Popover header */}
                <div className="bg-primary px-4 py-3">
                  <p className="text-[11px] font-medium uppercase tracking-widest text-primary-foreground/60">
                    {new Date(viewYear, viewMonth, day.day).toLocaleDateString("en-US", { weekday: "long" })}
                  </p>
                  <p className="mt-0.5 text-base font-bold text-primary-foreground">
                    {new Date(viewYear, viewMonth, day.day).toLocaleDateString("en-US", { month: "long", day: "numeric" })}
                  </p>
                  {day.completions.length > 0 && (
                    <p className="mt-0.5 text-xs text-primary-foreground/70">
                      {day.completions.length} task{day.completions.length > 1 ? "s" : ""} completed
                    </p>
                  )}
                </div>

                {/* Task list */}
                {day.completions.length === 0 ? (
                  <div className="flex flex-col items-center gap-1 py-5 text-center">
                    <span className="text-2xl">🌿</span>
                    <p className="text-xs text-muted-foreground">No tasks completed</p>
                  </div>
                ) : (
                  <>
                    <ul className="max-h-48 divide-y divide-border/40 overflow-y-auto">
                      {day.completions.map((task, i) => (
                        <li key={i} className="flex items-center gap-3 px-4 py-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-base">
                            {getEmoji(task.category)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium leading-tight text-foreground/90">
                              {task.title ?? "Task completed"}
                            </span>
                            {task.category && (
                              <span className="text-[10px] capitalize text-muted-foreground/70">
                                {task.category}
                              </span>
                            )}
                          </span>
                          <div className="flex shrink-0 flex-col items-end gap-0.5">
                            {(task.points ?? 0) > 0 && (
                              <span className="text-[11px] font-semibold text-primary">
                                +{task.points} pts
                              </span>
                            )}
                            {(task.co2 ?? 0) > 0 && (
                              <span className="text-[10px] text-muted-foreground">
                                {task.co2} kg CO₂
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>

                    {/* Summary footer */}
                    {day.completions.length > 1 && (
                      <div className="flex items-center justify-between border-t border-border/40 bg-muted/30 px-4 py-2">
                        <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Zap className="h-3 w-3" />
                          Total
                        </span>
                        <div className="flex items-center gap-3 text-[11px]">
                          {totalPts > 0 && (
                            <span className="font-semibold text-primary">+{totalPts} pts</span>
                          )}
                          {totalCo2 > 0 && (
                            <span className="text-muted-foreground">{totalCo2.toFixed(1)} kg CO₂</span>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </PopoverContent>
            </Popover>
          );
        })}
      </div>

      {/* ── Footer ── */}
      <div className="flex items-center justify-between pt-0.5 text-[11px] text-muted-foreground/60">
        <span className="flex items-center gap-1.5">
          <Leaf className="h-3 w-3 text-primary/60" />
          tap a day to see details
        </span>
        <span className="font-medium">{totalTasks} all-time tasks</span>
      </div>
    </div>
  );
}
