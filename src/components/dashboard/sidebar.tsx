"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Target,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Leaf,
  Building2,
  BarChart3,
} from "lucide-react";
import { useState, type ComponentType } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/context/auth-context";
import { isAdminRole } from "@/types/types";

const personalLinks = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/reports",
    label: "Reports",
    icon: FileText,
  },
  {
    href: "/dashboard/goals",
    label: "Goals",
    icon: Target,
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: Settings,
  },
];

const workplaceLinks = [
  {
    href: "/dashboard/workplace",
    label: "Overview",
    icon: Building2,
  },
  {
    href: "/dashboard/workplace/reports",
    label: "Reports",
    icon: BarChart3,
  },
  {
    href: "/dashboard/workplace/goals",
    label: "Goals",
    icon: Target,
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: Settings,
  },
];

// Settings is the one entry that always stays in the sidebar. The Dashboard
// link is intentionally NOT here for simple users / admins — it lives in the
// top navbar. Reports/Goals are hidden until their content is designed.
const settingsLink = personalLinks[3];

export function DashboardSidebar() {
  const { role, userProfile } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [workplaceExpanded, setWorkplaceExpanded] = useState(true);

  const isBusiness = isAdminRole(role);
  const isEmployee = role === "employee";
  // The workplace ESG pages only make sense for a user linked to a business.
  const hasWorkplace = Boolean(userProfile?.businessId);

  const mobileLinks = isBusiness
    ? hasWorkplace
      ? workplaceLinks
      : [settingsLink]
    : isEmployee
      ? hasWorkplace
        ? [personalLinks[0], personalLinks[1], workplaceLinks[0], workplaceLinks[3]]
        : personalLinks
      : // Simple user: Dashboard is in the navbar; only Settings here.
        [settingsLink];

  const isLinkActive = (href: string) => {
    const exactOnlyRoutes = ["/dashboard", "/dashboard/workplace"];
    if (exactOnlyRoutes.includes(href)) {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderLink = (
    link: { href: string; label: string; icon: ComponentType<{ className?: string }> },
    compact = false
  ) => {
    const isActive = isLinkActive(link.href);

    return (
      <Link
        key={link.href}
        href={link.href}
        className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all ${
          isActive
            ? "bg-primary/20 text-primary shadow-sm"
            : "text-muted-foreground hover:bg-primary/10 hover:text-foreground"
        } ${compact ? "justify-center" : ""}`}
        title={compact ? link.label : undefined}
      >
        <link.icon className={`h-5 w-5 shrink-0 ${isActive ? "text-primary" : ""}`} />
        {!compact && link.label}
      </Link>
    );
  };

  return (
    <>
      <aside
        className={`hidden border-r border-border/30 bg-transparent backdrop-blur-2xl transition-all duration-300 lg:flex lg:flex-col ${
          collapsed ? "lg:w-20" : "lg:w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b px-4">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Leaf className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-sm font-bold text-primary">GreenHabits</span>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="h-8 w-8 shrink-0"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="flex-1 space-y-1 px-2 py-4">
          {/* Employees keep their full personal section. */}
          {isEmployee && (
            <>
              {!collapsed && (
                <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Personal
                </p>
              )}
              {personalLinks.map((link) => renderLink(link, collapsed))}
            </>
          )}

          {/* Simple users (B2C): only Settings. Dashboard lives in the top
              navbar; Reports/Goals are not designed yet. */}
          {!isBusiness && !isEmployee && renderLink(settingsLink, collapsed)}

          {/* Workplace ESG section — employees or admins WITH a linked business. */}
          {(isEmployee || isBusiness) && hasWorkplace && (
            <div className="pt-2">
              {!collapsed ? (
                <Button
                  variant="ghost"
                  className="mb-1 h-8 w-full justify-between rounded-xl px-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground hover:bg-primary/10"
                  onClick={() => setWorkplaceExpanded((prev) => !prev)}
                >
                  Workplace
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      workplaceExpanded ? "rotate-0" : "-rotate-90"
                    }`}
                  />
                </Button>
              ) : (
                <div className="mb-2 mt-1 flex justify-center text-muted-foreground">
                  <Building2 className="h-4 w-4" />
                </div>
              )}

              {(collapsed || workplaceExpanded) &&
                workplaceLinks.map((link) => renderLink(link, collapsed))}
            </div>
          )}

          {/* Admins have no personal section; without a linked business, the
              ESG pages are hidden and only Settings remains. */}
          {isBusiness && !hasWorkplace && renderLink(settingsLink, collapsed)}
        </nav>
      </aside>

      <nav className="fixed bottom-0 left-0 z-50 flex w-full border-t border-border/30 bg-transparent backdrop-blur-xl pb-safe lg:hidden">
        {mobileLinks.map((link) => {
          const isActive = isLinkActive(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-all ${
                isActive ? "scale-105 text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <link.icon className="h-5 w-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
