"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BarChart3, Leaf, Lock, Trophy } from "lucide-react";

import { InteractiveHeroBG } from "@/components/layout/InteractiveHeroBG";
import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/ui/gradient-text";
import { cn } from "@/lib/utils";

type FaqSectionKey = "how" | "impact" | "privacy" | "rewards";

type FaqQuestion = {
  id: string;
  question: string;
  answer: string;
};

type FaqSection = {
  key: FaqSectionKey;
  title: string;
  icon: React.ReactNode;
  blurb: string;
  questions: FaqQuestion[];
};

function useTypedText(value: string, speedMs = 12) {
  const reducedMotion = useReducedMotion();
  const [typed, setTyped] = useState(value);

  useEffect(() => {
    let intervalId: number | null = null;
    const timeoutId = window.setTimeout(() => {
      if (reducedMotion) {
        setTyped(value);
        return;
      }

      let index = 0;
      setTyped("");

      intervalId = window.setInterval(() => {
        index += 1;
        setTyped(value.slice(0, index));
        if (index >= value.length && intervalId !== null) {
          window.clearInterval(intervalId);
          intervalId = null;
        }
      }, speedMs);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [reducedMotion, speedMs, value]);

  return typed;
}

const chipMotion = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
};

export default function Page() {
  const sections: FaqSection[] = useMemo(
    () => [
      {
        key: "how",
        title: "How it works",
        icon: <Leaf className="size-5" />,
        blurb: "GreenHabits turns real-world actions into measurable, validated impact.",
        questions: [
          {
            id: "how-1",
            question: "What makes GreenHabits different from a habit tracker?",
            answer:
              "GreenHabits isn’t about checking boxes — it’s about proof. You log real-world sustainable actions, then we estimate the CO₂ impact and verify it using signals like GPS context and behavior patterns.\n\nThat means your progress represents real impact, not just intention.",
          },
          {
            id: "how-2",
            question: "What does verification actually mean?",
            answer:
              "Verification is our way of reducing greenwashing. Some actions can be auto-verified (for example: location context, repeat patterns, and consistency signals). Others may be semi-verified with lightweight prompts.\n\nWe keep it calm and minimal — the goal is confidence, not friction.",
          },
          {
            id: "how-3",
            question: "Do I need special hardware?",
            answer:
              "No. GreenHabits uses the sensors and signals your phone already has. We’re careful to keep the experience battery-friendly and privacy-aware.",
          },
        ],
      },
      {
        key: "impact",
        title: "Impact & CO₂ tracking",
        icon: <BarChart3 className="size-5" />,
        blurb: "CO₂ estimates that feel grounded — with a validation layer that adds confidence.",
        questions: [
          {
            id: "impact-1",
            question: "How do you calculate CO₂ saved?",
            answer:
              "We translate actions into estimated CO₂ impact using common emissions factors and reasonable assumptions (like distance, frequency, and category).\n\nYou’ll see impact in human-scale numbers — designed to be understandable, not abstract.",
          },
          {
            id: "impact-2",
            question: "Is the impact exact?",
            answer:
              "Impact is an estimate — but it’s not a guess. We treat each action like a measurement problem: we combine a model (emissions factors) with context signals to produce a best-effort estimate.\n\nThat’s also why verification matters: it helps the estimate stay honest.",
          },
          {
            id: "impact-3",
            question: "Can I export my impact data?",
            answer:
              "Yes. GreenHabits supports exporting reports so you can share progress with your team, school, or workplace — without turning your data into a marketing stunt.",
          },
        ],
      },
      {
        key: "privacy",
        title: "Privacy & data",
        icon: <Lock className="size-5" />,
        blurb: "Privacy-first by default. Verification doesn’t mean surveillance.",
        questions: [
          {
            id: "privacy-1",
            question: "Do you sell my data?",
            answer:
              "No. We don’t sell personal data. Period.\n\nIf we use data to improve verification, it’s to make the product smarter — not to monetize you.",
          },
          {
            id: "privacy-2",
            question: "How do location signals work without being creepy?",
            answer:
              "We only use what’s needed for validation. Think context, not tracking. We avoid storing more than necessary, and we aim for clarity: you should always understand why an input is being requested.",
          },
          {
            id: "privacy-3",
            question: "Can I delete my account?",
            answer:
              "Yes — you can delete your account and associated data at any time. We keep the experience simple and respectful.",
          },
        ],
      },
      {
        key: "rewards",
        title: "Rewards & gamification",
        icon: <Trophy className="size-5" />,
        blurb: "Motivation, without the gimmicks. Streaks are nice — evidence is better.",
        questions: [
          {
            id: "rewards-1",
            question: "Do you have points or rewards?",
            answer:
              "Yes — you can earn Eco Points from verified actions. Rewards are designed to reinforce real behavior, not spam you with badges.\n\nWe’re intentional: fewer, better rewards — tied to verified impact.",
          },
          {
            id: "rewards-2",
            question: "Can I use this with my workplace or community?",
            answer:
              "Absolutely. GreenHabits can support teams with shared goals and reporting — while still keeping individual privacy boundaries intact.",
          },
        ],
      },
    ],
    []
  );

  const [activeSection, setActiveSection] = useState<FaqSectionKey>("how");
  const activeSectionData = sections.find((s) => s.key === activeSection) ?? sections[0];

  const [activeQuestionId, setActiveQuestionId] = useState<string>(() => {
    return sections.find((s) => s.key === "how")?.questions[0]?.id ?? "";
  });

  const handleSelectSection = (key: FaqSectionKey) => {
    setActiveSection(key);
    const nextQuestionId = sections.find((s) => s.key === key)?.questions[0]?.id ?? "";
    setActiveQuestionId(nextQuestionId);
  };

  const activeQuestion =
    activeSectionData.questions.find((q) => q.id === activeQuestionId) ??
    activeSectionData.questions[0];

  const typedAnswer = useTypedText(activeQuestion?.answer ?? "", 10);

  return (
    <div className="page-shell">
      <section className="page-hero relative overflow-hidden border-b-0 !py-20 sm:!py-24 lg:!py-28">
        <InteractiveHeroBG />
        <div className="section-wrap relative z-10">
          <div className="mx-auto max-w-4xl text-center">
            <p className="page-hero-kicker text-primary-foreground/75">FAQ</p>
            <h1 className="page-hero-title text-primary-foreground drop-shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
              Questions, <GradientText>answered clearly</GradientText>
            </h1>
            <p className="page-hero-lead text-primary-foreground/80">
              No greenwashing. Just real impact.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="section-wrap">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div className="space-y-6">
              <div className="fun-surface p-5 sm:p-6">
                <h2 className="headline-fun text-lg font-semibold tracking-tight text-primary">
                  Pick a topic
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Tap a section, then choose a question. Answers appear like an assistant — calm,
                  direct, and grounded.
                </p>

                <div className="mt-5 grid gap-3">
                  {sections.map((section) => {
                    const isActive = section.key === activeSection;
                    return (
                      <button
                        key={section.key}
                        type="button"
                        onClick={() => handleSelectSection(section.key)}
                        className={cn(
                          "group flex w-full items-start gap-3 rounded-3xl px-4 py-3 text-left transition",
                          "bg-background/40 hover:bg-background/60",
                          "ring-1 ring-border/50 hover:ring-primary/20",
                          isActive && "bg-background/65 ring-primary/25"
                        )}
                      >
                        <div
                          className={cn(
                            "mt-0.5 flex size-10 items-center justify-center rounded-2xl",
                            "bg-secondary/70 text-primary",
                            "transition group-hover:scale-[1.03]"
                          )}
                        >
                          {section.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center justify-between gap-3">
                            <div className="font-semibold text-foreground">{section.title}</div>
                            <div className="text-xs font-medium text-muted-foreground">
                              {section.questions.length} questions
                            </div>
                          </div>
                          <div className="mt-1 text-sm text-muted-foreground">{section.blurb}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="fun-surface p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-semibold tracking-tight text-primary">
                    Questions in {activeSectionData.title}
                  </h3>
                  <div className="text-xs text-muted-foreground">Select one</div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <AnimatePresence initial={false} mode="popLayout">
                    {activeSectionData.questions.map((q) => {
                      const selected = q.id === activeQuestionId;
                      return (
                        <motion.button
                          key={q.id}
                          layout
                          type="button"
                          onClick={() => setActiveQuestionId(q.id)}
                          variants={chipMotion}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          transition={{ duration: 0.18, ease: "easeOut" }}
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          className={cn(
                            "rounded-3xl px-4 py-2 text-sm transition",
                            "bg-background/40 hover:bg-background/60",
                            "ring-1 ring-border/50 hover:ring-primary/20",
                            selected && "bg-primary/10 text-foreground ring-primary/25"
                          )}
                        >
                          {q.question}
                        </motion.button>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="lg:sticky lg:top-[calc(var(--site-header-h)+20px)]">
              <div className="fun-surface relative overflow-hidden p-6 sm:p-8">
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0 opacity-70",
                    "bg-[radial-gradient(circle_at_18%_22%,color-mix(in_oklab,var(--surface-mint)_70%,transparent)_0%,transparent_52%),radial-gradient(circle_at_86%_78%,color-mix(in_oklab,var(--surface-forest)_38%,transparent)_0%,transparent_62%)]"
                  )}
                />

                <div className="relative">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
                      <div>
                        <div className="text-sm font-semibold text-foreground">
                          GreenHabits Assistant
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Verified answers, calm tone
                        </div>
                      </div>
                    </div>
                    <div className="text-xs font-medium text-muted-foreground">
                      {activeSectionData.title}
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="text-lg font-semibold tracking-tight text-foreground">
                      {activeQuestion?.question}
                    </div>

                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={activeQuestion?.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.22, ease: "easeOut" }}
                        className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground"
                      >
                        {typedAnswer.split("\n\n").map((paragraph, index) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-sm text-muted-foreground">
                      Still curious? We’re happy to help.
                    </div>
                    <Button
                      asChild
                      size="sm"
                      className="rounded-3xl bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Link href="/contact">Contact the team</Link>
                    </Button>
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
