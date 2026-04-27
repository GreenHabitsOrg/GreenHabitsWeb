"use client";

import { usePathname } from "next/navigation";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";

type AppChromeProps = {
  children: React.ReactNode;
};

const AUTH_ROUTES = new Set(["/login", "/register"]);

export function AppChrome({ children }: AppChromeProps) {
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.has(pathname);

  if (isAuthRoute) {
    return (
      <div className="relative flex min-h-screen flex-col">
        <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
          <BackgroundGradientAnimation
            interactive={false}
            gradientBackgroundStart="color-mix(in oklab, var(--surface-sand) 48%, var(--background))"
            gradientBackgroundEnd="color-mix(in oklab, var(--surface-mint) 44%, var(--background))"
            firstColor="37, 89, 56"
            secondColor="179, 146, 131"
            thirdColor="197, 217, 208"
            fourthColor="215, 178, 109"
            fifthColor="104, 150, 126"
            pointerColor="37, 89, 56"
            size="100%"
            blendingValue="hard-light"
            containerClassName="fixed inset-0 h-screen w-screen"
          />
        </div>
        <Navbar />
        <div className="site-header-spacer" aria-hidden="true" />
        <main className="relative z-10 flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="global-bg-effects" aria-hidden="true">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
        <div className="blob blob-4" />
        <div className="ring ring-1" />
        <div className="ring ring-2" />
        <div className="ring ring-3" />
        <div className="sparkles" />
      </div>

      <Navbar />
      <div className="site-header-spacer" aria-hidden="true" />

      <div className="main-background relative z-10 flex-grow">
        <main className="relative z-10">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
