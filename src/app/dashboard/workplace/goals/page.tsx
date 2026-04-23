"use client";

import { workplaceGoalsMock } from "@/lib/services/dashboard-mock-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function WorkplaceGoalsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="headline-fun text-2xl font-semibold tracking-tight">Workplace Goals</h1>
        <p className="text-muted-foreground">
          Team sustainability targets for categories and reporting periods
        </p>
      </div>

      <Card className="fun-surface overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg">Organization Goals</CardTitle>
          <CardDescription>
            Preview goals for employees and business admins
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {workplaceGoalsMock.map((goal) => {
            const progress = Math.min((goal.progress / Math.max(goal.target, 1)) * 100, 100);
            return (
              <div key={goal.id} className="rounded-xl border border-border/50 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{goal.title}</p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {goal.category} · {goal.periodLabel}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">
                    {goal.progress}/{goal.target}
                  </p>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-primary/10">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
                </div>
              </div>
            );
          })}

          <div className="pt-2">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              Add Workplace Goal
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
