"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { isAdminRole } from "@/types/types";
import { DashboardSidebar } from "@/components/dashboard/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, userProfile, role, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }

    if (!loading && user) {
      const currentRole = role || userProfile?.role || "user";
      const isWorkplaceRoute = pathname.startsWith("/dashboard/workplace");

      if (isAdminRole(currentRole)) {
        if (pathname === "/dashboard") {
          router.push("/dashboard/workplace");
          return;
        }
        if (pathname === "/dashboard/reports" || pathname === "/dashboard/goals") {
          router.push("/dashboard/workplace");
          return;
        }
      }

      if (currentRole === "user" && isWorkplaceRoute) {
        router.push("/dashboard");
      }
    }
  }, [user, userProfile, role, loading, pathname, router]);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-transparent text-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-500 border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-transparent text-foreground">
      <DashboardSidebar />
      <main className="flex-1 overflow-auto bg-transparent pb-20 lg:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
