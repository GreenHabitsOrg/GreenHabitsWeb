"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/context/auth-context";
import { userService } from "@/lib/services/user-client-service";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Shield, Building2, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { user, userProfile, role } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [workplaceAnonymity, setWorkplaceAnonymity] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (userProfile?.displayName) {
      setDisplayName(userProfile.displayName);
    }
    setWorkplaceAnonymity(Boolean(userProfile?.settings?.workplaceAnonymity));
  }, [userProfile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsUpdating(true);
    try {
      // Issue E fix: ONLY update safe admin fields. Do not allow client 
      // to pass arbitrary stats or points objects here.
      await userService.updateUserProfile(user.uid, {
        displayName: displayName.trim(),
        settings: {
          ...userProfile?.settings,
          workplaceAnonymity,
          notificationsEnabled: userProfile?.settings?.notificationsEnabled ?? false,
          dailyReminder: userProfile?.settings?.dailyReminder ?? false,
          darkMode: userProfile?.settings?.darkMode ?? false,
          shareDataForImpact: userProfile?.settings?.shareDataForImpact ?? false,
          reminderTime: userProfile?.settings?.reminderTime ?? "09:00",
          language: userProfile?.settings?.language ?? "en",
        },
      });
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="headline-fun text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and preferences
        </p>
      </div>

      {/* Editable Profile Settings */}
      <Card className="fun-surface overflow-hidden float-lift">
        <form onSubmit={handleUpdateProfile}>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Profile Information</CardTitle>
            <CardDescription>Update your personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 pt-0">
            <div className="flex items-center gap-4 pb-2">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-bold text-primary-foreground shadow-inner">
                {(
                  displayName?.[0] ||
                  userProfile?.displayName?.[0] ||
                  user?.email?.[0] ||
                  "U"
                ).toUpperCase()}
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold">
                  {displayName || "User"}
                </h3>
                <Badge
                  variant="secondary"
                  className="bg-primary/20 text-primary capitalize w-fit"
                >
                  {role || "user"} Account
                </Badge>
              </div>
            </div>

            <div className="grid items-start gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    value={user?.email || ""}
                    disabled
                    className="pl-9 bg-muted/50 cursor-not-allowed"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Email cannot be changed directly for security reasons.
                </p>
              </div>

              <div
                className={
                  userProfile?.businessId
                    ? "space-y-2 pb-2"
                    : "space-y-2 pb-2 sm:col-span-2"
                }
              >
                <Label htmlFor="role">Account Type</Label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="role"
                    value={role || "user"}
                    disabled
                    className="pl-9 bg-muted/50 cursor-not-allowed capitalize"
                  />
                </div>
              </div>

              {userProfile?.businessId && (
                <div className="space-y-2">
                  <Label htmlFor="businessId">Business ID</Label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="businessId"
                      value={userProfile.businessId}
                      disabled
                      className="pl-9 bg-muted/50 cursor-not-allowed"
                    />
                  </div>
                </div>
              )}

              {role === "employee" && (
                <div className="space-y-2 sm:col-span-2">
                  <Label>Workplace Privacy</Label>
                  <div className="flex items-center gap-2 rounded-xl border border-border/50 p-3">
                    <input
                      type="checkbox"
                      id="workplaceAnonymity"
                      checked={workplaceAnonymity}
                      onChange={(e) => setWorkplaceAnonymity(e.target.checked)}
                      className="h-4 w-4 rounded border border-border"
                    />
                    <label htmlFor="workplaceAnonymity" className="text-sm text-muted-foreground">
                      Keep my identity anonymous in workplace task completion lists and reports
                    </label>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex justify-end px-5 py-3">
            <Button
              type="submit"
              disabled={
                isUpdating ||
                (displayName === userProfile?.displayName &&
                  workplaceAnonymity === Boolean(userProfile?.settings?.workplaceAnonymity))
              }
              className="bg-primary hover:bg-primary/90 text-primary-foreground min-w-[120px]"
            >
              {isUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isUpdating ? "Saving..." : "Save Changes"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Stats card (Read Only via Mobile App sync) */}
      <Card className="fun-surface overflow-hidden float-lift">
        <CardHeader>
          <CardTitle className="text-lg">Gamification Stats</CardTitle>
          <CardDescription>
            These stats are read-only on the web. Complete habits in the GreenHabits mobile app to update them.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-border/50 bg-primary/5 p-4 text-center backdrop-blur-sm shadow-sm">
              <p className="text-2xl font-bold text-primary">
                {userProfile?.stats?.totalPoints || 0}
              </p>
              <p className="text-xs font-medium text-muted-foreground mt-1">Total Points</p>
            </div>
            <div className="rounded-2xl border border-border/50 bg-primary/5 p-4 text-center backdrop-blur-sm shadow-sm">
              <p className="text-2xl font-bold text-chart-2">
                {userProfile?.stats?.level || 1}
              </p>
              <p className="text-xs font-medium text-muted-foreground mt-1">Level</p>
            </div>
            <div className="rounded-2xl border border-border/50 bg-primary/5 p-4 text-center backdrop-blur-sm shadow-sm">
              <p className="text-2xl font-bold text-chart-3">
                {userProfile?.stats?.completedHabits || 0}
              </p>
              <p className="text-xs font-medium text-muted-foreground mt-1">Habits Done</p>
            </div>
            <div className="rounded-2xl border border-border/50 bg-primary/5 p-4 text-center backdrop-blur-sm shadow-sm">
              <p className="text-2xl font-bold text-chart-4">
                {(userProfile?.stats?.carbonSaved || 0).toFixed(1)}
              </p>
              <p className="text-xs font-medium text-muted-foreground mt-1">CO₂ Saved (kg)</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
