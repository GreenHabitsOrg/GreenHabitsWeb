"use client";

/**
 * Data Sources & Methodology
 *
 * A scroll-linked "verification pipeline" that explains how GreenHabits turns
 * real user actions into the numbers on the dashboard. Everything is built on
 * the existing forest-green palette + glass surfaces; Geist Mono is used for
 * "telemetry" accents to give the page an instrument-panel, data-forward feel.
 *
 * Illustrative figures (CO2, confidence, leaderboard rows) are tagged EXAMPLE
 * so the page practises the transparency it describes.
 */

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  type Variants,
} from "motion/react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  Flame,
  Footprints,
  Gauge,
  Leaf,
  Navigation,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/ui/gradient-text";

/* ------------------------------------------------------------------ */
/*  Motion primitives                                                  */
/* ------------------------------------------------------------------ */

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.04 } },
};

/** Reveals children on first scroll-into-view. */
function Reveal({
  children,
  className,
  amount = 0.3,
}: {
  children: ReactNode;
  className?: string;
  amount?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Count-up (rAF, reduced-motion aware)                               */
/* ------------------------------------------------------------------ */

function CountUp({
  to,
  decimals = 0,
  duration = 1500,
  prefix = "",
  suffix = "",
}: {
  to: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(0);

  useEffect(() => {
    // Skip animation entirely for reduced-motion (value is rendered directly
    // below) — avoids a synchronous setState in the effect body.
    if (!inView || reduce) return;
    let raf = 0;
    let start = 0;
    const step = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      setVal(to * eased);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration, reduce]);

  const display = reduce ? to : val;
  const formatted = display.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Small shared atoms                                                 */
/* ------------------------------------------------------------------ */

/** Uppercase, letter-spaced monospace label used for "telemetry" captions. */
function Mono({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`font-mono text-[0.7rem] uppercase tracking-[0.18em] ${className}`}
    >
      {children}
    </span>
  );
}

/** Tiny "EXAMPLE" tag to flag illustrative numbers. */
function ExampleTag({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/40 px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground ${className}`}
    >
      <span className="h-1 w-1 rounded-full bg-muted-foreground/70" />
      example
    </span>
  );
}

/** Pulsing "live / verified" dot. */
function LiveDot({ color = "var(--primary)" }: { color?: string }) {
  return (
    <span className="relative flex h-2 w-2">
      <span
        className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
        style={{ backgroundColor: color }}
      />
      <span
        className="relative inline-flex h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Instrument visuals                                                 */
/* ------------------------------------------------------------------ */

/** Horizontal meter that fills to `value`% when scrolled into view. */
function ConfidenceMeter({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const reduce = useReducedMotion();

  return (
    <div ref={ref} className="w-full">
      <div className="mb-1.5 flex items-baseline justify-between">
        <Mono className="text-muted-foreground">confidence</Mono>
        <span className="font-mono text-lg font-semibold text-foreground tabular-nums">
          {inView ? <CountUp to={value} duration={1400} /> : "0"}
          <span className="text-muted-foreground">%</span>
        </span>
      </div>
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted/60">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            background:
              "linear-gradient(90deg, var(--primary), hsl(var(--color-2)))",
          }}
          initial={{ width: "0%" }}
          animate={inView ? { width: `${value}%` } : { width: "0%" }}
          transition={{ duration: reduce ? 0 : 1.4, ease: EASE }}
        />
      </div>
    </div>
  );
}

/** The showpiece: an AI photo-validation verdict card. */
function AiVerdictCard() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border/70 bg-card/70 backdrop-blur-xl">
      {/* header strip */}
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <Mono className="text-foreground">AI image validation</Mono>
        </div>
        <div className="flex items-center gap-2">
          <LiveDot color="hsl(var(--color-2))" />
          <Mono className="text-muted-foreground">real-time</Mono>
        </div>
      </div>

      <div className="grid gap-5 p-5 sm:grid-cols-[1fr_1.2fr]">
        {/* faux photo tile */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/60">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(120% 120% at 25% 15%, color-mix(in oklab, var(--surface-mint) 90%, transparent), transparent 60%), radial-gradient(120% 120% at 85% 90%, color-mix(in oklab, var(--surface-forest) 80%, transparent), transparent 62%), color-mix(in oklab, var(--primary) 12%, var(--card))",
            }}
          />
          {/* scan line */}
          <motion.div
            aria-hidden
            className="absolute inset-x-0 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, hsl(var(--color-2)), transparent)",
              boxShadow: "0 0 12px 1px hsl(var(--color-2))",
            }}
            initial={{ top: "8%", opacity: 0 }}
            whileInView={{ top: ["8%", "92%", "8%"], opacity: [0, 1, 0] }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 2.4, ease: "easeInOut" }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <Leaf className="h-9 w-9 text-primary/80" />
            <Mono className="text-muted-foreground">reusable_bag.jpg</Mono>
          </div>
          {/* corner brackets */}
          <span className="absolute left-3 top-3 h-4 w-4 rounded-tl-md border-l-2 border-t-2 border-primary/60" />
          <span className="absolute right-3 top-3 h-4 w-4 rounded-tr-md border-r-2 border-t-2 border-primary/60" />
          <span className="absolute bottom-3 left-3 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-primary/60" />
          <span className="absolute bottom-3 right-3 h-4 w-4 rounded-br-md border-b-2 border-r-2 border-primary/60" />
        </div>

        {/* verdict */}
        <div className="flex flex-col justify-center gap-4">
          <div className="flex items-center justify-between">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.14em]"
              style={{
                color: "hsl(var(--color-2))",
                backgroundColor: "color-mix(in oklab, hsl(var(--color-2)) 16%, transparent)",
              }}
            >
              <BadgeCheck className="h-3.5 w-3.5" />
              verified
            </span>
            <ExampleTag />
          </div>

          <ConfidenceMeter value={97} />

          <div className="rounded-xl border border-border/60 bg-background/40 p-3">
            <Mono className="text-muted-foreground">verdict · explanation</Mono>
            <p className="mt-1 text-sm leading-relaxed text-foreground">
              Reusable bag detected at checkout. Matches task criteria — points
              and carbon savings released.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** GPS route with an animated path-draw + distance readout. */
function GpsRoute() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const d = "M 20 104 C 70 104, 78 40, 130 44 S 214 96, 256 56 S 304 26, 300 22";

  return (
    <div className="rounded-3xl border border-border/70 bg-card/70 p-5 backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Navigation className="h-4 w-4 text-primary" />
          <Mono className="text-foreground">GPS-verified route</Mono>
        </div>
        <ExampleTag />
      </div>

      <svg
        ref={ref}
        viewBox="0 0 320 128"
        className="h-auto w-full"
        aria-hidden
      >
        {/* faint baseline */}
        <path
          d={d}
          fill="none"
          stroke="color-mix(in oklab, var(--foreground) 12%, transparent)"
          strokeWidth={2}
          strokeDasharray="3 6"
          strokeLinecap="round"
        />
        {/* drawn route */}
        <motion.path
          d={d}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={3}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={inView ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{ duration: reduce ? 0 : 1.8, ease: EASE }}
          style={{ filter: "drop-shadow(0 2px 6px color-mix(in oklab, var(--primary) 40%, transparent))" }}
        />
        {/* start marker */}
        <circle cx={20} cy={104} r={5} fill="var(--primary)" />
        {/* end marker (pops after the draw) */}
        <motion.circle
          cx={300}
          cy={22}
          r={6}
          fill="hsl(var(--color-2))"
          initial={{ scale: 0, opacity: 0 }}
          animate={inView ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          transition={{ delay: reduce ? 0 : 1.7, duration: 0.4, ease: EASE }}
          style={{ transformOrigin: "300px 22px" }}
        />
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
        <span className="font-mono text-xl font-semibold text-foreground tabular-nums">
          <CountUp to={3.2} decimals={1} suffix=" km" />
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          distance measured, not self-reported
        </span>
      </div>
    </div>
  );
}

/** Streak ring + verified points readout. */
function StreakStat() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const reduce = useReducedMotion();
  const size = 132;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = r * 2 * Math.PI;
  const pct = 0.62; // illustrative streak progress

  return (
    <div className="flex flex-col items-center gap-5 rounded-3xl border border-border/70 bg-card/70 p-6 backdrop-blur-xl sm:flex-row sm:gap-7">
      <div className="relative" style={{ width: size, height: size }}>
        <svg ref={ref} width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="color-mix(in oklab, var(--foreground) 10%, transparent)"
            strokeWidth={stroke}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--primary)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={inView ? { strokeDashoffset: c - pct * c } : { strokeDashoffset: c }}
            transition={{ duration: reduce ? 0 : 1.6, ease: EASE }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
          <Flame className="h-5 w-5 text-primary" />
          <span className="mt-0.5 text-3xl font-bold tabular-nums text-foreground">
            {inView ? <CountUp to={12} duration={1200} /> : "0"}
          </span>
          <Mono className="text-muted-foreground">day streak</Mono>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 sm:items-start">
        <ExampleTag />
        <div>
          <span className="font-mono text-2xl font-semibold text-foreground tabular-nums">
            +<CountUp to={45} /> pts
          </span>
          <p className="text-sm text-muted-foreground">awarded the moment the task verified</p>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Trophy className="h-4 w-4 text-primary" />
          personal best · <span className="font-medium text-foreground">28 days</span>
        </div>
      </div>
    </div>
  );
}

/** Mini live leaderboard with bars that grow into view. */
function Leaderboard() {
  const rows = [
    { name: "Maya", pts: 2480, you: false },
    { name: "You", pts: 2210, you: true, up: true },
    { name: "Leo", pts: 1975, you: false },
    { name: "Sam", pts: 1640, you: false },
  ];
  const max = Math.max(...rows.map((r) => r.pts));
  const reduce = useReducedMotion();

  return (
    <div className="rounded-3xl border border-border/70 bg-card/70 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          <Mono className="text-foreground">live leaderboard</Mono>
        </div>
        <ExampleTag />
      </div>

      <div className="space-y-3">
        {rows.map((row, i) => (
          <div key={row.name} className="flex items-center gap-3">
            <span className="w-5 text-right font-mono text-sm text-muted-foreground">
              {i + 1}
            </span>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                row.you
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {row.name.slice(0, 1)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span
                  className={`truncate text-sm ${
                    row.you ? "font-semibold text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {row.name}
                  {row.up && (
                    <ArrowUpRight className="ml-1 inline h-3.5 w-3.5 text-primary" />
                  )}
                </span>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {row.pts.toLocaleString()}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted/60">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: row.you
                      ? "linear-gradient(90deg, var(--primary), hsl(var(--color-2)))"
                      : "color-mix(in oklab, var(--primary) 34%, transparent)",
                  }}
                  initial={{ width: "0%" }}
                  whileInView={{ width: `${(row.pts / max) * 100}%` }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: reduce ? 0 : 1.1, ease: EASE, delay: i * 0.08 }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 text-primary" />
        no projection — just a live count of what each person has done
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Section content model                                              */
/* ------------------------------------------------------------------ */

type Section = {
  icon: typeof Activity;
  tag: string;
  title: string;
  body: ReactNode;
  visual?: ReactNode;
};

const SECTIONS: Section[] = [
  {
    icon: Activity,
    tag: "source",
    title: "Your actions drive the numbers",
    body: (
      <>
        <p>
          Every metric in GreenHabits starts with you. When you complete a habit
          or sustainability task, the app records that action and immediately
          updates your personal dashboard. Your points, your carbon savings, and
          your streak all reflect what you have actually done.
        </p>
        <div className="mt-5 rounded-2xl border border-primary/25 bg-primary/5 p-4">
          <p className="text-base font-medium text-foreground">
            There is no estimation in your activity data.
            <span className="block text-primary">
              If you completed it, it counts. If you didn&apos;t, it doesn&apos;t.
            </span>
          </p>
        </div>
      </>
    ),
  },
  {
    icon: Gauge,
    tag: "carbon model",
    title: "How carbon savings are calculated",
    body: (
      <>
        <p>
          Each task carries a carbon-savings value grounded in peer-reviewed
          environmental research and lifecycle-assessment studies. Bodies such as
          the IPCC and the EPA, alongside leading academic institutions, have
          quantified the real-world impact of everyday changes — walking instead
          of driving, reducing a load of laundry, cutting a single-use plastic
          item. We draw on that evidence to assign a meaningful CO₂ figure to
          each action.
        </p>
        <p className="mt-4">
          When you complete a task, that value is added to your running total.
          Your lifetime carbon-savings figure is the cumulative record of every
          task you have ever completed — a true measure of your contribution over
          time.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {["IPCC", "EPA", "Academic LCA"].map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/50 px-3 py-1 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground"
            >
              <BadgeCheck className="h-3.5 w-3.5 text-primary" />
              {s}
            </span>
          ))}
        </div>
      </>
    ),
    visual: (
      <div className="rounded-3xl border border-border/70 bg-card/70 p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <Mono className="text-muted-foreground">walk · 3.2 km</Mono>
          <ExampleTag />
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-4xl font-bold tabular-nums text-foreground">
            <CountUp to={0.74} decimals={2} prefix="−" />
          </span>
          <span className="font-mono text-sm text-muted-foreground">kg CO₂</span>
        </div>
        <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-primary">
          source: transport LCA factor
        </p>
      </div>
    ),
  },
  {
    icon: Footprints,
    tag: "gps verified",
    title: "Walking & movement tasks",
    body: (
      <>
        <p>
          For tasks that involve physical activity — like walking a route instead
          of driving — GreenHabits uses your phone&apos;s GPS to verify the
          distance you actually covered. That gives your carbon savings extra
          credibility: the number isn&apos;t self-reported, it&apos;s based on
          where you went.
        </p>
        <p className="mt-4">
          These tasks pass through a verification step before your points and
          savings are confirmed — which is why they may take a moment to appear
          after you finish.
        </p>
      </>
    ),
    visual: <GpsRoute />,
  },
  {
    icon: Camera,
    tag: "visual ai",
    title: "Visual AI validation",
    body: (
      <>
        <p>
          Some tasks ask you to take a photo as proof — a reusable bag at the
          checkout, a home compost bin, a plant-based meal. GreenHabits uses AI
          image recognition to review your photo in real time and confirm the
          action genuinely took place.
        </p>
        <p className="mt-4">
          The AI returns a verdict, a confidence score, and a short explanation
          of its decision. Only verified photos unlock your points and carbon
          savings. This keeps the data honest — every contribution on the
          platform reflects something that actually happened.
        </p>
      </>
    ),
    visual: <AiVerdictCard />,
  },
  {
    icon: Trophy,
    tag: "rewards",
    title: "Points & rewards",
    body: (
      <>
        <p>
          Points are awarded the moment your task is verified, based on the
          effort and impact of that action. As they accumulate, you can redeem
          them directly inside the app — exchanging points for rewards that
          celebrate your commitment to a greener lifestyle.
        </p>
        <p className="mt-4">
          Streaks track how many days in a row you&apos;ve been active. Keeping a
          streak is one of the strongest signals of lasting behaviour change, and
          the app tracks both your current streak and your personal best.
        </p>
      </>
    ),
    visual: <StreakStat />,
  },
  {
    icon: Users,
    tag: "social",
    title: "Friends, leaderboards & gamification",
    body: (
      <>
        <p>
          Sustainability is more powerful — and more fun — when it&apos;s social.
          GreenHabits lets you connect with friends and watch your collective
          impact grow. A live leaderboard ranks everyone by points earned and
          carbon saved, turning everyday habits into friendly competition.
        </p>
        <p className="mt-4">
          Every figure on the leaderboard is real. No estimation, no projection —
          just a live count of what each person has actually done. Seeing your
          name climb as your actions add up is one of the most effective ways to
          build lasting green habits.
        </p>
      </>
    ),
    visual: <Leaderboard />,
  },
  {
    icon: ShieldCheck,
    tag: "commitment",
    title: "Our commitment to accuracy",
    body: (
      <p>
        We keep it simple on purpose: your numbers come from your actions, not
        algorithms. If you ever spot something that looks off, reach out — and
        we&apos;ll look into it.
      </p>
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  Pipeline section                                                   */
/* ------------------------------------------------------------------ */

function PipelineSection({ section, index }: { section: Section; index: number }) {
  const Icon = section.icon;
  return (
    <section className="relative pl-16 pb-14 sm:pl-24 sm:pb-16">
      {/* node */}
      <Reveal className="absolute left-0 top-0">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-border/70 bg-card/80 shadow-sm backdrop-blur-xl">
          <Icon className="h-6 w-6 text-primary" />
          <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary font-mono text-[0.65rem] font-bold text-primary-foreground">
            {index + 1}
          </span>
        </div>
      </Reveal>

      <Reveal className="fun-surface float-lift p-6 sm:p-8">
        <Mono className="text-primary">
          step {String(index + 1).padStart(2, "0")} · {section.tag}
        </Mono>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl headline-fun">
          {section.title}
        </h2>
        <div className="mt-4 space-y-1 text-base leading-relaxed text-muted-foreground">
          {section.body}
        </div>
        {section.visual && <div className="mt-6">{section.visual}</div>}
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function DataSourcesPage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start center", "end end"],
  });
  const fill = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  const manifest = [
    { value: "00", label: "estimates in your activity data" },
    { value: "GPS", label: "verified movement" },
    { value: "AI", label: "reviewed photo proof" },
    { value: "100%", label: "real leaderboard" },
  ];

  return (
    <div className="page-shell">
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="section-wrap max-w-4xl text-center">
          <Reveal>
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-4 py-1.5 backdrop-blur-xl">
              <LiveDot />
              <Mono className="text-muted-foreground">
                methodology · transparency report
              </Mono>
            </div>
          </Reveal>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-6 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl headline-fun"
          >
            Data Sources &amp; <GradientText>Methodology</GradientText>
          </motion.h1>

          <Reveal>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              How GreenHabits measures your environmental impact — and how every
              number on your dashboard is calculated, verified, and kept honest.
            </p>
          </Reveal>

          {/* manifest chips */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {manifest.map((m) => (
              <motion.div
                key={m.label}
                variants={fadeUp}
                className="rounded-2xl border border-border/70 bg-card/60 p-4 text-left backdrop-blur-xl"
              >
                <div className="font-mono text-2xl font-bold text-primary">
                  {m.value}
                </div>
                <div className="mt-1 text-xs leading-snug text-muted-foreground">
                  {m.label}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ---------- Pipeline ---------- */}
      <section className="pb-8">
        <div className="section-wrap max-w-3xl">
          <div ref={trackRef} className="relative">
            {/* spine: base line + scroll-linked fill */}
            <div
              aria-hidden
              className="absolute bottom-0 left-[27px] top-0 w-px bg-border/70 sm:left-[27px]"
            />
            <motion.div
              aria-hidden
              className="absolute left-[27px] top-0 w-px origin-top"
              style={{
                scaleY: fill,
                height: "100%",
                background:
                  "linear-gradient(to bottom, var(--primary), hsl(var(--color-2)))",
                boxShadow: "0 0 10px 0 color-mix(in oklab, var(--primary) 50%, transparent)",
              }}
            />

            {SECTIONS.map((section, i) => (
              <PipelineSection key={section.title} section={section} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Closing CTA ---------- */}
      <section className="pb-20 pt-4">
        <div className="section-wrap max-w-3xl">
          <Reveal>
            <div className="fun-surface relative overflow-hidden p-8 text-center sm:p-12">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                  background:
                    "radial-gradient(70% 120% at 50% 0%, color-mix(in oklab, var(--surface-forest) 70%, transparent), transparent 70%)",
                }}
              />
              <div className="relative">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                  <Leaf className="h-6 w-6 text-primary" />
                </span>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl headline-fun">
                  Numbers from your actions, not algorithms
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
                  Need a deeper breakdown of methodology, data lineage, or source
                  mapping? The GreenHabits team is happy to walk you through it.
                </p>
                <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Button asChild size="lg" className="rounded-2xl">
                    <Link href="/contact">
                      Contact the GreenHabits Team
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="rounded-2xl">
                    <Link href="/dashboard">Back to your dashboard</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
