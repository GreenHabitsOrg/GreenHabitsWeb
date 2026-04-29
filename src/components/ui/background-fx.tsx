"use client";

import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";

type BackgroundFXProps = {
  className?: string;
};

export function BackgroundFX({ className }: BackgroundFXProps) {
  const reducedMotion = useReducedMotion();

  const orbTransition = reducedMotion
    ? undefined
    : {
        duration: 18,
        ease: [0.42, 0, 0.58, 1] as const,
        repeat: Infinity,
        repeatType: "mirror" as const,
      };

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden",
        "bgfx-surface",
        className
      )}
    >
      <motion.div
        className={cn("bgfx-orb bgfx-orb--mint", "-left-24 -top-28")}
        initial={false}
        animate={
          reducedMotion
            ? undefined
            : {
                y: [0, -18, 0],
                x: [0, 10, 0],
                rotate: [0, 6, 0],
                scale: [1, 1.06, 1],
              }
        }
        transition={orbTransition}
      />

      <motion.div
        className={cn("bgfx-orb bgfx-orb--forest", "-right-28 top-[22%]")}
        initial={false}
        animate={
          reducedMotion
            ? undefined
            : {
                y: [0, 14, 0],
                x: [0, -12, 0],
                rotate: [0, -5, 0],
                scale: [1, 1.05, 1],
              }
        }
        transition={orbTransition}
      />

      <motion.div
        className={cn("bgfx-orb bgfx-orb--sand", "left-1/2 top-[78%]")}
        style={{ transform: "translateX(-50%)" }}
        initial={false}
        animate={
          reducedMotion
            ? undefined
            : {
                y: [0, -12, 0],
                rotate: [0, 4, 0],
                scale: [1, 1.04, 1],
              }
        }
        transition={{
          duration: 22,
          ease: [0.42, 0, 0.58, 1] as const,
          repeat: Infinity,
          repeatType: "mirror",
        }}
      />

      <div className="bgfx-grid" />
      <div className="bgfx-noise" />
      <div className="bgfx-vignette" />
    </div>
  );
}
