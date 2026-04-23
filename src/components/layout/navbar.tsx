"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, LogIn, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/context/auth-context";
import { logout } from "@/lib/services/auth-service";

const baseNavLinks = [
  { href: "/", label: "Home" },
  { href: "/download", label: "Download" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, userProfile } = useAuth();
  const pathname = usePathname();
  const isHome = pathname === "/";

  const navLinks = useMemo(() => {
    if (!user) return baseNavLinks;

    return [
      baseNavLinks[0],
      baseNavLinks[1],
      { href: "/dashboard", label: "Dashboard" },
      ...baseNavLinks.slice(2),
    ];
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    const hiddenClass = "gh-header-hidden";

    let lastY = window.scrollY;
    let ticking = false;

    function update() {
      const y = window.scrollY;

      // Header behavior:
      // - scroll down => hide
      // - scroll up   => show
      const delta = y - lastY;

      if (y < 24 || delta < -8) {
        root.classList.remove(hiddenClass);
      } else if (delta > 10 && y > 80) {
        root.classList.add(hiddenClass);
      }

      lastY = y;
      ticking = false;
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      root.classList.remove(hiddenClass);
    };
  }, [pathname]);

  // Outer header background is green only on Home. The rounded container stays green everywhere.
  const headerBgClass = isHome ? "bg-[#255938]" : "bg-transparent";

  const barClass =
    "border border-white/12 bg-[#255938] shadow-[0_18px_36px_rgba(0,0,0,0.18)]";

  const linkClass = "text-white/90 hover:bg-white/10 hover:text-white";

  const profileLinkClass = "bg-white/10 text-white hover:bg-white/16";

  const logoutButtonClass = "text-white/80 hover:bg-white/10 hover:text-white";

  const mobileLinkClass = isHome
    ? "text-white/85 hover:bg-white/10 hover:text-white"
    : "text-muted-foreground hover:bg-accent hover:text-primary";

  const mobileWrapClass = isHome
    ? "border-t border-white/12 bg-[#255938] md:hidden"
    : "border-t border-border/70 bg-background md:hidden";

  return (
    <header className={`site-header z-50 w-full py-3 ${headerBgClass}`}>
      <div className="section-wrap">
        <div
          className={`mx-auto flex h-16 items-center justify-between rounded-3xl px-4 sm:px-6 ${barClass}`}
        >
          <Link href="/" className="flex items-center">
            <Image
              src="/banner-logo.png"
              alt="GreenHabits logo"
              width={220}
              height={64}
              className="h-10 w-auto"
              priority
            />
          </Link>

          <nav className="hidden md:flex md:items-center md:gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-2xl px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 ${linkClass}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Auth section - desktop */}
          <div className="hidden md:flex md:items-center md:gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/dashboard"
                  className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${profileLinkClass}`}
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs font-bold text-white">
                    {(
                      userProfile?.displayName?.[0] ||
                      user.email?.[0] ||
                      "U"
                    ).toUpperCase()}
                  </div>
                  <span className="max-w-[100px] truncate">
                    {userProfile?.displayName || user.email?.split("@")[0]}
                  </span>
                </Link>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className={logoutButtonClass}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  asChild
                  className="text-white/90 hover:bg-white/10 hover:text-white"
                >
                  <Link href="/login">
                    <LogIn className="mr-1.5 h-4 w-4" />
                    Login
                  </Link>
                </Button>

                <Button
                  size="sm"
                  asChild
                  className="bg-white text-[#255938] hover:bg-white/90"
                >
                  <Link href="/register">Sign Up</Link>
                </Button>
              </div>
            )}
          </div>

          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-2xl text-white/90 hover:bg-white/10 hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className={mobileWrapClass}>
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6 lg:px-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${mobileLinkClass}`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Auth section - mobile */}
              <div
                className={`mt-2 border-t pt-2 ${
                  isHome ? "border-white/12" : "border-border/70"
                }`}
              >
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
                        isHome ? "text-white" : "text-green-700"
                      }`}
                    >
                      <User className="h-4 w-4" />
                      {userProfile?.displayName || user.email?.split("@")[0]}
                    </Link>

                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className={
                        isHome
                          ? "w-full rounded-md px-3 py-2 text-left text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white"
                          : "w-full rounded-md px-3 py-2 text-left text-sm font-medium text-muted-foreground hover:bg-accent hover:text-primary"
                      }
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${mobileLinkClass}`}
                    >
                      <LogIn className="h-4 w-4" />
                      Login
                    </Link>

                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className={
                        isHome
                          ? "mt-1 block rounded-md bg-white px-3 py-2 text-center text-sm font-medium text-[#255938] hover:bg-white/90"
                          : "mt-1 block rounded-md bg-green-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-green-700"
                      }
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
