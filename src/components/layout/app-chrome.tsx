"use client";

import { usePathname } from "next/navigation";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BackgroundFX } from "@/components/ui/background-fx";

type AppChromeProps = {
  children: React.ReactNode;
};

const AUTH_ROUTES = new Set(["/login", "/register"]);
const DASHBOARD_PREFIX = "/dashboard";

export function AppChrome({ children }: AppChromeProps) {
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.has(pathname);
  const isDashboardRoute = pathname.startsWith(DASHBOARD_PREFIX);

  if (isAuthRoute) {
    return (
      <div className="relative flex min-h-screen flex-col">
        <BackgroundFX />
        <Navbar />
        <div className="site-header-spacer" aria-hidden="true" />
        <main className="relative z-10 flex-1">{children}</main>
      </div>
    );
  }

  if (isDashboardRoute) {
    return (
      <div className="relative flex min-h-screen flex-col">
        <BackgroundFX />
        <Navbar />
        <div className="site-header-spacer" aria-hidden="true" />
        <main className="relative z-10 flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col">
      <BackgroundFX />
      <Navbar />
      <div className="site-header-spacer" aria-hidden="true" />

      <main className="relative z-10 flex-1">{children}</main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
