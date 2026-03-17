"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/download", label: "Download" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-background/55 py-3 backdrop-blur-xl">
      <div className="section-wrap">
        <div className="mx-auto flex h-16 items-center justify-between rounded-3xl border border-[#255938]/70 bg-[#255938]/95 px-4 shadow-[0_18px_36px_rgba(37,89,56,0.26)] sm:px-6">
        <Link href="/" className="flex items-center">
          <Image
            src="/logogh.png"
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
              className="rounded-2xl px-4 py-2 text-sm font-medium text-primary-foreground/90 transition hover:-translate-y-0.5 hover:bg-primary-foreground/14 hover:text-primary-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="md:hidden">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-2xl text-primary-foreground hover:bg-primary-foreground/14 hover:text-primary-foreground"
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
          <div className="mt-3 rounded-3xl border border-[#255938]/70 bg-[#255938]/95 p-2 shadow-[0_18px_36px_rgba(37,89,56,0.26)] md:hidden">
            <nav className="flex flex-col gap-1 px-2 py-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-2xl px-3 py-2 text-sm font-medium text-primary-foreground/90 transition-colors hover:bg-primary-foreground/14 hover:text-primary-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
