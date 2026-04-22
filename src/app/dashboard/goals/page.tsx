"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/context/auth-context";
import { userGoalService } from "@/lib/services/user-client-service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Loader2, Target } from "lucide-react";
import { toast } from "sonner";
import type { UserGoal } from "@/types/types";

const CATEGORIES = ["energy", "water", "waste", "transport"] as const;
type Category = (typeof CATEGORIES)[number];

const CATEGORY_COLORS: Record<Category, string> = {
  energy: "bg-amber-500/20 text-amber-700 dark:text-amber-400",
  water: "bg-blue-500/20 text-blue-700 dark:text-blue-400",
  waste: "bg-green-500/20 text-green-700 dark:text-green-400",
  transport: "bg-purple-500/20 text-purple-700 dark:text-purple-400",
};

function GoalCard({ goal, onDelete }: { goal: UserGoal; onDelete: (id: string) => void }) {
  const percent = Math.min((goal.progress / Math.max(goal.target, 1)) * 100, 100);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(goal.id);
      toast.success("Goal removed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="rounded-xl border border-border/50 bg-card/50 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <p className="font-medium text-sm">{goal.title}</p>
          <div className="flex items-center gap-2">
            <Badge className={`text-xs capitalize ${CATEGORY_COLORS[goal.category as Category] || ""}`}>
              {goal.category}
            </Badge>
            <span className="text-xs text-muted-foreground">{goal.periodLabel}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold whitespace-nowrap">{goal.progress}/{goal.target}</span>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={handleDelete} disabled={deleting}>
            {deleting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
          </Button>
        </div>
      </div>
      <div className="space-y-1">
        <div className="h-2 w-full overflow-hidden rounded-full bg-primary/10">
          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
        <p className="text-xs text-right text-muted-foreground">{percent.toFixed(0)}%</p>
      </div>
    </div>
  );
}

function AddGoalForm({ onAdd }: { onAdd: (goal: Omit<UserGoal, "id" | "createdAt" | "updatedAt">) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("energy");
  const [target, setTarget] = useState("10");
  const [periodLabel, setPeriodLabel] = useState("This month");
  const [periodStart, setPeriodStart] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  });
  const [periodEnd, setPeriodEnd] = useState(() => {
    const now = new Date();
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return last.toISOString().slice(0, 10);
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onAdd({
        title: title.trim(),
        category,
        periodLabel: periodLabel.trim() || "Custom",
        periodStart,
        periodEnd,
        target: parseInt(target, 10) || 10,
        progress: 0,
      });
      setTitle("");
      setTarget("10");
      setOpen(false);
      toast.success("Goal created!");
    } catch (err) {
      toast.error("Failed to create goal");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">
        <Plus className="mr-2 h-4 w-4" />
        Add Goal
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-4">
      <p className="font-semibold text-sm">New Goal</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="goal-title">Goal Title</Label>
          <Input id="goal-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Complete 10 energy tasks" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="goal-category">Category</Label>
          <select
            id="goal-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="h-10 w-full rounded-md border border-input bg-card/70 px-3 py-2 text-sm backdrop-blur-md"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="goal-target">Target (tasks)</Label>
          <Input id="goal-target" type="number" min="1" value={target} onChange={e => setTarget(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="goal-period">Period Label</Label>
          <Input id="goal-period" value={periodLabel} onChange={e => setPeriodLabel(e.target.value)} placeholder="e.g. This month" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="goal-start">Start Date</Label>
          <input
            id="goal-start"
            type="date"
            value={periodStart}
            onChange={(e) => setPeriodStart(e.target.value)}
            className="h-10 w-full rounded-md border border-input bg-card/70 px-3 py-2 text-sm backdrop-blur-md"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="goal-end">End Date</Label>
          <input
            id="goal-end"
            type="date"
            value={periodEnd}
            min={periodStart}
            onChange={(e) => setPeriodEnd(e.target.value)}
            className="h-10 w-full rounded-md border border-input bg-card/70 px-3 py-2 text-sm backdrop-blur-md"
          />
        </div>
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={saving} className="bg-primary text-primary-foreground">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
          {saving ? "Saving..." : "Create Goal"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>
  );
}

export default function GoalsPage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<UserGoal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchGoals = useCallback(async () => {
    if (!user) return;
    try {
      const data = await userGoalService.getUserGoals(user.uid);
      setGoals(data);
    } catch (err) {
      console.error("Failed to load goals", err);
      toast.error("Failed to load goals");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  const handleAdd = async (goalData: Omit<UserGoal, "id" | "createdAt" | "updatedAt">) => {
    if (!user) return;
    const id = await userGoalService.createUserGoal(user.uid, goalData);
    setGoals(prev => [...prev, { id, ...goalData, createdAt: new Date(), updatedAt: new Date() }]);
  };

  const handleDelete = async (goalId: string) => {
    if (!user) return;
    await userGoalService.deleteUserGoal(user.uid, goalId);
    setGoals(prev => prev.filter(g => g.id !== goalId));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="headline-fun text-2xl font-semibold tracking-tight">Goals</h1>
        <p className="text-muted-foreground">Set and track your personal sustainability goals by category and period</p>
      </div>

      <Card className="fun-surface overflow-hidden float-lift">
        <CardHeader>
          <CardTitle className="text-lg">Personal Goals</CardTitle>
          <CardDescription>Track task completions by category over a period you define</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
            </div>
          ) : goals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
              <Target className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No goals yet. Create your first goal below.</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {goals.map(goal => (
                <GoalCard key={goal.id} goal={goal} onDelete={handleDelete} />
              ))}
            </div>
          )}

          <AddGoalForm onAdd={handleAdd} />
        </CardContent>
      </Card>
    </div>
  );
}
