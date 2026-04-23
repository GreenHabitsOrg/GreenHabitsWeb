"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

const screenshots = [
  {
    src: "/screenshots/home.jpg",
    alt: "GreenHabits mobile app home screen",
  },
  {
    src: "/screenshots/tasks.jpeg",
    alt: "GreenHabits mobile app daily tasks screen",
  },
  {
    src: "/screenshots/profile.jpg",
    alt: "GreenHabits mobile app profile screen",
  },
  {
    src: "/screenshots/map.jpeg",
    alt: "GreenHabits mobile app map screen",
  },
  {
    src: "/screenshots/stats.jpeg",
    alt: "GreenHabits mobile app stats screen",
  },
];

const topRowOffsets = [
  "rotate-[-2deg] sm:translate-y-3",
  "rotate-[1deg] sm:-translate-y-1",
  "rotate-[-1.5deg] sm:translate-y-5",
];

const bottomRowOffsets = [
  "rotate-[-1deg] sm:translate-y-2",
  "rotate-[1.5deg] sm:translate-y-4",
];

export function ScreenshotGallery() {
  const [activeScreenshot, setActiveScreenshot] = useState<number | null>(null);

  return (
    <>
      <div className="mx-auto mt-8 grid max-w-5xl gap-6 sm:grid-cols-3">
        {screenshots.slice(0, 3).map((screenshot, index) => {

          return (
            <button
              key={screenshot.src}
              type="button"
              onClick={() => setActiveScreenshot(index)}
              className={`relative overflow-hidden rounded-4xl border-2 border-border/70 bg-card shadow-sm transition-transform duration-300 hover:scale-[1.02] ${topRowOffsets[index]}`}
              aria-label={`Open ${screenshot.alt}`}
            >
              <Image
                src={screenshot.src}
                alt={screenshot.alt}
                width={768}
                height={1664}
                className="h-[240px] w-full object-cover object-top sm:h-[320px]"
              />
            </button>
          );
        })}
      </div>

      <div className="mx-auto mt-6 grid max-w-3xl gap-6 sm:grid-cols-2">
        {screenshots.slice(3).map((screenshot, index) => {
          const screenshotIndex = index + 3;

          return (
            <button
              key={screenshot.src}
              type="button"
              onClick={() => setActiveScreenshot(screenshotIndex)}
              className={`relative overflow-hidden rounded-4xl border-2 border-border/70 bg-card shadow-sm transition-transform duration-300 hover:scale-[1.02] ${bottomRowOffsets[index]}`}
              aria-label={`Open ${screenshot.alt}`}
            >
              <Image
                src={screenshot.src}
                alt={screenshot.alt}
                width={768}
                height={1664}
                className="h-[260px] w-full object-cover object-top sm:h-[380px]"
              />
            </button>
          );
        })}
      </div>

      {activeScreenshot !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            onClick={() => setActiveScreenshot(null)}
            aria-label="Close image preview"
          />

          <div className="relative z-10">
            <div className="w-fit overflow-hidden rounded-4xl border border-border bg-background shadow-xl">
              <Image
                src={screenshots[activeScreenshot].src}
                alt={screenshots[activeScreenshot].alt}
                width={768}
                height={1664}
                className="block h-auto max-h-[85vh] w-auto max-w-[90vw] object-contain"
                priority
              />
            </div>

            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="absolute -right-14 top-4 rounded-full"
              onClick={() => setActiveScreenshot(null)}
              aria-label="Close"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
}