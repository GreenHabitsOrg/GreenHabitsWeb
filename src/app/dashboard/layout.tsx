"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { isAdminRole } from "@/types/types";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Footer } from "@/components/layout/footer";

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
      const hasWorkplace = Boolean(userProfile?.businessId);
      const isWorkplaceRoute = pathname.startsWith("/dashboard/workplace");

      // The workplace ESG pages require a linked business. Without one, no role
      // may view them — bounce to the live dashboard. (Settings lives at
      // /dashboard/settings, outside this prefix, so it stays reachable.)
      if (isWorkplaceRoute && !hasWorkplace) {
        router.push("/dashboard");
        return;
      }

      // Admins with a linked business use the workplace area for Reports/Goals.
      if (isAdminRole(currentRole) && hasWorkplace) {
        if (pathname === "/dashboard/reports" || pathname === "/dashboard/goals") {
          router.push("/dashboard/workplace");
          return;
        }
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
      <main className="flex flex-1 flex-col overflow-auto bg-transparent pb-20 lg:pb-0">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
        <div className="mt-auto">
          <Footer />
        </div>
      </main>
    </div>
  );
}
