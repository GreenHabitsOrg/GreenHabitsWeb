"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

type Viewport = {
  width: number;
  height: number;
};

export function InteractiveHeroBG() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 40, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 40, damping: 20 });

  const [viewport, setViewport] = useState<Viewport>(() => ({
    width: typeof window === "undefined" ? 1200 : window.innerWidth,
    height: typeof window === "undefined" ? 800 : window.innerHeight,
  }));

  useEffect(() => {
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };

    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  const { width, height } = viewport;

  const normalizedX = useTransform(smoothX, (value) => {
    if (!width) return 0;
    return (value - width / 2) / width;
  });

  const normalizedY = useTransform(smoothY, (value) => {
    if (!height) return 0;
    return (value - height / 2) / height;
  });

  const auroraX = useTransform(normalizedX, (v) => v * 30);
  const auroraY = useTransform(normalizedY, (v) => v * 22);

  const orbNearX = useTransform(normalizedX, (v) => v * 68);
  const orbNearY = useTransform(normalizedY, (v) => v * 52);

  const orbMidX = useTransform(normalizedX, (v) => v * -46);
  const orbMidY = useTransform(normalizedY, (v) => v * 38);

  const orbFarX = useTransform(normalizedX, (v) => v * 28);
  const orbFarY = useTransform(normalizedY, (v) => v * -22);

  const gridX = useTransform(normalizedX, (v) => v * 10);
  const gridY = useTransform(normalizedY, (v) => v * 8);

  const glowSize = useMemo(() => 520, []);

  return (
    <div
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      style={{
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 78%, transparent 100%)",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 78%, transparent 100%)",
      }}
    >
      {/* DEEP BASE */}
      <div className="absolute inset-0 bg-[#1F4D3B]" />

      {/* BASE AURORA (slow parallax drift) */}
      <motion.div
        aria-hidden="true"
        style={{ x: auroraX, y: auroraY }}
        className="absolute -inset-[12%] opacity-90 will-change-transform"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(167,243,208,0.22),transparent_46%),radial-gradient(circle_at_78%_18%,rgba(52,211,153,0.16),transparent_48%),radial-gradient(circle_at_52%_84%,rgba(236,201,147,0.14),transparent_58%)]" />
      </motion.div>

      {/* CURSOR GLOW */}
      <motion.div
        aria-hidden="true"
        style={{
          x: smoothX,
          y: smoothY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        className="absolute rounded-full blur-3xl will-change-transform mix-blend-soft-light"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            width: glowSize,
            height: glowSize,
            background:
              "radial-gradient(circle at 30% 30%, rgba(167,243,208,0.28), rgba(52,211,153,0.14) 40%, rgba(236,201,147,0.08) 58%, transparent 74%)",
          }}
        />
      </motion.div>

      {/* FLOATING ORBS (depth layers) */}
      <motion.div
        aria-hidden="true"
        style={{ x: orbNearX, y: orbNearY }}
        className="absolute left-[8%] top-[12%] size-[320px] rounded-full bg-emerald-200/16 blur-3xl will-change-transform"
      />
      <motion.div
        aria-hidden="true"
        style={{ x: orbMidX, y: orbMidY }}
        className="absolute right-[10%] top-[18%] size-[380px] rounded-full bg-green-100/14 blur-3xl will-change-transform"
      />
      <motion.div
        aria-hidden="true"
        style={{ x: orbFarX, y: orbFarY }}
        className="absolute bottom-[-140px] left-[42%] size-[460px] rounded-full bg-amber-100/14 blur-3xl will-change-transform"
      />

      {/* SUBTLE VIGNETTE */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(circle at 50% 40%, transparent 0%, rgba(0,0,0,0.36) 72%, rgba(0,0,0,0.52) 100%)",
        }}
      />

      {/* GRID OVERLAY (very low opacity) */}
      <motion.div
        aria-hidden="true"
        style={{ x: gridX, y: gridY }}
        className="absolute inset-0 opacity-[0.04] will-change-transform"
      >
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.22)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.22)_1px,transparent_1px)] bg-[size:80px_80px]" />
      </motion.div>
    </div>
  );
}
