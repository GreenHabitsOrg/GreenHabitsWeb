"use client";

import type { ComponentPropsWithoutRef } from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

type GradientTextProps = ComponentPropsWithoutRef<typeof motion.span>;

function GradientText({ className, ...props }: GradientTextProps) {
  return (
    <motion.span
      className={cn("inline-block gh-gradient-text", className)}
      {...props}
    />
  );
}

export { GradientText };
