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
  const [homeHeroVisible, setHomeHeroVisible] = useState(true);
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

  useEffect(() => {
    if (!isHome) return;

    const hero = document.getElementById("home-hero");
    if (!hero) return;

    const rootStyle = getComputedStyle(document.documentElement);
    const headerHeightRaw = rootStyle.getPropertyValue("--site-header-h").trim();
    const headerHeight = Number.parseFloat(headerHeightRaw) || 88;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHomeHeroVisible(entry.isIntersecting);
      },
      {
        threshold: 0,
        // Shrink the viewport by the header height so we switch as soon as the hero
        // is no longer behind the fixed header.
        rootMargin: `-${headerHeight}px 0px 0px 0px`,
      }
    );

    observer.observe(hero);

    return () => {
      observer.disconnect();
    };
  }, [isHome]);

  const isHomeForestMode = isHome && homeHeroVisible;

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Full-width header background:
  // - Home while hero is visible: forest green
  // - Otherwise: transparent so the page background shows through
  const headerBgClass = isHomeForestMode ? "bg-[var(--hero-forest)]" : "bg-transparent";

  // Rounded bar stays forest green always.
  const barClass =
    "border border-white/12 bg-[var(--hero-forest)] backdrop-blur-xl shadow-[0_18px_36px_rgba(0,0,0,0.14)]";

  const getLinkClass = (href: string) => {
    const active = isLinkActive(href);
    return active
      ? "bg-white/20 text-white shadow-sm"
      : "text-white/90 hover:bg-white/10 hover:text-white";
  };

  const getMobileLinkClass = (href: string) => {
    const active = isLinkActive(href);
    return active
      ? "bg-white/20 text-white"
      : "text-white/85 hover:bg-white/10 hover:text-white";
  };

  const profileLinkClass = "bg-white/10 text-white hover:bg-white/16";

  const logoutButtonClass = "text-white/80 hover:bg-white/10 hover:text-white";

  const mobileWrapClass =
    "border-t border-white/12 bg-[var(--hero-forest)] backdrop-blur-xl md:hidden";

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
                className={`rounded-2xl px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 ${getLinkClass(link.href)}`}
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
                  className="bg-white text-[var(--hero-forest)] hover:bg-white/90"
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
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${getMobileLinkClass(link.href)}`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Auth section - mobile */}
              <div className="mt-2 border-t border-white/12 pt-2">
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-white"
                    >
                      <User className="h-4 w-4" />
                      {userProfile?.displayName || user.email?.split("@")[0]}
                    </Link>

                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${getMobileLinkClass("/login")}`}
                    >
                      <LogIn className="h-4 w-4" />
                      Login
                    </Link>

                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="mt-1 block rounded-md bg-white px-3 py-2 text-center text-sm font-medium text-[var(--hero-forest)] hover:bg-white/90"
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
