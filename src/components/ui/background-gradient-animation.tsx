"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type BackgroundGradientAnimationProps = {
  gradientBackgroundStart?: string;
  gradientBackgroundEnd?: string;
  firstColor?: string;
  secondColor?: string;
  thirdColor?: string;
  fourthColor?: string;
  fifthColor?: string;
  pointerColor?: string;
  size?: string;
  blendingValue?: string;
  children?: ReactNode;
  className?: string;
  interactive?: boolean;
  containerClassName?: string;
};

export function BackgroundGradientAnimation({
  gradientBackgroundStart = "rgb(108, 0, 162)",
  gradientBackgroundEnd = "rgb(0, 17, 82)",
  firstColor = "18, 113, 255",
  secondColor = "221, 74, 255",
  thirdColor = "100, 220, 255",
  fourthColor = "200, 50, 50",
  fifthColor = "180, 180, 50",
  pointerColor = "140, 100, 255",
  size = "80%",
  blendingValue = "hard-light",
  children,
  className,
  interactive = true,
  containerClassName,
}: BackgroundGradientAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);

  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const rafId = useRef<number | null>(null);

  const [isSafari] = useState(() => {
    if (typeof navigator === "undefined") return false;
    return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  });

  const style = useMemo(() => {
    return {
      ["--gradient-background-start" as never]: gradientBackgroundStart,
      ["--gradient-background-end" as never]: gradientBackgroundEnd,
      ["--first-color" as never]: firstColor,
      ["--second-color" as never]: secondColor,
      ["--third-color" as never]: thirdColor,
      ["--fourth-color" as never]: fourthColor,
      ["--fifth-color" as never]: fifthColor,
      ["--pointer-color" as never]: pointerColor,
      ["--size" as never]: size,
      ["--blending-value" as never]: blendingValue,
    } satisfies CSSProperties;
  }, [
    blendingValue,
    fifthColor,
    firstColor,
    fourthColor,
    gradientBackgroundEnd,
    gradientBackgroundStart,
    pointerColor,
    secondColor,
    size,
    thirdColor,
  ]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    target.current.x = event.clientX - rect.left;
    target.current.y = event.clientY - rect.top;
  };

  useEffect(() => {
    if (!interactive) return;
    if (!pointerRef.current) return;

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mql.matches) return;

    const initToCenter = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      target.current.x = rect.width / 2;
      target.current.y = rect.height / 2;
      current.current.x = target.current.x;
      current.current.y = target.current.y;
    };

    initToCenter();

    const tick = () => {
      if (!pointerRef.current) return;

      current.current.x += (target.current.x - current.current.x) / 20;
      current.current.y += (target.current.y - current.current.y) / 20;

      pointerRef.current.style.transform = `translate(${Math.round(
        current.current.x
      )}px, ${Math.round(current.current.y)}px)`;

      rafId.current = window.requestAnimationFrame(tick);
    };

    rafId.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafId.current !== null) {
        window.cancelAnimationFrame(rafId.current);
      }
    };
  }, [interactive]);

  return (
    <div
      ref={containerRef}
      style={style}
      onMouseMove={interactive ? handleMouseMove : undefined}
      className={cn(
        "relative left-0 top-0 h-screen w-screen overflow-hidden bg-[linear-gradient(40deg,var(--gradient-background-start),var(--gradient-background-end))]",
        containerClassName
      )}
    >
      <svg className="hidden" aria-hidden="true">
        <defs>
          <filter id="blurMe">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>

      <div className={cn("relative z-10", className)}>{children}</div>

      <div
        aria-hidden="true"
        className={cn(
          "gradients-container pointer-events-none absolute inset-0 z-0 h-full w-full blur-lg",
          isSafari ? "blur-2xl" : "[filter:url(#blurMe)_blur(40px)]"
        )}
      >
        <div
          className={cn(
            "absolute opacity-100",
            "[background:radial-gradient(circle_at_center,_var(--first-color)_0,_var(--first-color)_50%)_no-repeat]",
            "[mix-blend-mode:var(--blending-value)]",
            "h-[var(--size)] w-[var(--size)]",
            "left-[calc(50%-var(--size)/2)] top-[calc(50%-var(--size)/2)]",
            "[transform-origin:center_center]",
            "animate-first"
          )}
        />
        <div
          className={cn(
            "absolute opacity-100",
            "[background:radial-gradient(circle_at_center,_rgba(var(--second-color),_0.8)_0,_rgba(var(--second-color),_0)_50%)_no-repeat]",
            "[mix-blend-mode:var(--blending-value)]",
            "h-[var(--size)] w-[var(--size)]",
            "left-[calc(50%-var(--size)/2)] top-[calc(50%-var(--size)/2)]",
            "[transform-origin:calc(50%-400px)]",
            "animate-second"
          )}
        />
        <div
          className={cn(
            "absolute opacity-100",
            "[background:radial-gradient(circle_at_center,_rgba(var(--third-color),_0.8)_0,_rgba(var(--third-color),_0)_50%)_no-repeat]",
            "[mix-blend-mode:var(--blending-value)]",
            "h-[var(--size)] w-[var(--size)]",
            "left-[calc(50%-var(--size)/2)] top-[calc(50%-var(--size)/2)]",
            "[transform-origin:calc(50%+400px)]",
            "animate-third"
          )}
        />
        <div
          className={cn(
            "absolute opacity-70",
            "[background:radial-gradient(circle_at_center,_rgba(var(--fourth-color),_0.8)_0,_rgba(var(--fourth-color),_0)_50%)_no-repeat]",
            "[mix-blend-mode:var(--blending-value)]",
            "h-[var(--size)] w-[var(--size)]",
            "left-[calc(50%-var(--size)/2)] top-[calc(50%-var(--size)/2)]",
            "[transform-origin:calc(50%-200px)]",
            "animate-fourth"
          )}
        />
        <div
          className={cn(
            "absolute opacity-100",
            "[background:radial-gradient(circle_at_center,_rgba(var(--fifth-color),_0.8)_0,_rgba(var(--fifth-color),_0)_50%)_no-repeat]",
            "[mix-blend-mode:var(--blending-value)]",
            "h-[var(--size)] w-[var(--size)]",
            "left-[calc(50%-var(--size)/2)] top-[calc(50%-var(--size)/2)]",
            "[transform-origin:calc(50%-800px)_calc(50%+800px)]",
            "animate-fifth"
          )}
        />

        {interactive && (
          <div
            ref={pointerRef}
            className={cn(
              "absolute -left-1/2 -top-1/2 h-full w-full opacity-70",
              "[background:radial-gradient(circle_at_center,_rgba(var(--pointer-color),_0.8)_0,_rgba(var(--pointer-color),_0)_50%)_no-repeat]",
              "[mix-blend-mode:var(--blending-value)]"
            )}
          />
        )}
      </div>
    </div>
  );
}
