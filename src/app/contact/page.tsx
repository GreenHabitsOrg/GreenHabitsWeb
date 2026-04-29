"use client";

import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";

import { ContactForm } from "@/components/contact/contact-form";
import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/ui/gradient-text";
import { cn } from "@/lib/utils";

export default function Page() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div className="section-wrap">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="relative">
              <p className="page-hero-kicker">CONTACT</p>
              <h1 className="page-hero-title">
                Let’s build <GradientText>real impact</GradientText> together
              </h1>
              <p className="page-hero-lead">
                Whether you’re a user, partner, or just curious — we’d love to hear from you.
              </p>

              <div className="mt-8 grid gap-4">
                <div className="fun-surface p-5 ring-1 ring-primary/10">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex size-10 items-center justify-center rounded-2xl bg-secondary/70">
                      <ShieldCheck className="size-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground">Trust, quietly</div>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        We never sell personal data. Messages are reviewed by humans.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild variant="secondary" className="rounded-3xl">
                  <Link href="/faq">Browse FAQs</Link>
                </Button>
                <a
                  href="mailto:support@greenhabits.app"
                  className="inline-flex items-center gap-2 rounded-3xl bg-secondary/70 px-4 py-2 text-sm font-medium text-foreground shadow-sm ring-1 ring-border/50 transition hover:bg-secondary/80 hover:ring-primary/20"
                >
                  <Mail className="size-4 text-primary" />
                  support@greenhabits.app
                </a>
              </div>
            </div>

            <div className="fun-surface float-lift relative overflow-hidden p-6 sm:p-8">
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 opacity-70",
                  "bg-[radial-gradient(circle_at_18%_22%,color-mix(in_oklab,var(--surface-sand)_72%,transparent)_0%,transparent_58%),radial-gradient(circle_at_86%_78%,color-mix(in_oklab,var(--surface-mint)_62%,transparent)_0%,transparent_60%)]"
                )}
              />

              <div className="relative">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="headline-fun text-xl font-semibold tracking-tight text-foreground">
                      Send a message
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      We read every note. Clear, specific context helps.
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <ContactForm />
                </div>

                <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                    <span>Verification-first product team</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
