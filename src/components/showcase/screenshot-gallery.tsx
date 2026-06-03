"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";

const screenshots = [
  { src: "/screenshots/home1.jpg", alt: "GreenHabits home screen" },
  { src: "/screenshots/home2.jpg", alt: "GreenHabits home screen 2" },
  { src: "/screenshots/tasks.jpg", alt: "GreenHabits daily tasks" },
  { src: "/screenshots/profile.jpg", alt: "GreenHabits profile" },
  { src: "/screenshots/stats.jpg", alt: "GreenHabits statistics" },
  { src: "/screenshots/friends.jpg", alt: "GreenHabits friends" },
];

// Unique offset per phone — intentionally irregular, not a simple even/odd pattern
const phoneOffsets = [
  "sm:-rotate-3 sm:translate-y-0",    // home1: leans left, sits at top
  "sm:rotate-2 sm:translate-y-16",    // home2: leans right, dropped mid
  "sm:-rotate-1 sm:translate-y-6",    // tasks: barely tilted, slight drop
  "sm:rotate-3 sm:translate-y-24",    // profile: most chaotic, lowest
  "sm:-rotate-2 sm:translate-y-1",    // stats: leans left, near top
  "sm:rotate-1 sm:translate-y-12",    // friends: subtle tilt, mid-drop
];

export function ScreenshotGallery() {
  const [activeScreenshot, setActiveScreenshot] = useState<number | null>(null);

  return (
    <>
      {/* Phone grid — fills full width, no scroll */}
      <div className="grid grid-cols-3 gap-2 pb-8 pt-4 sm:grid-cols-6 sm:gap-3 sm:pb-40 sm:pt-4">
        {screenshots.map((screenshot, index) => (
          <button
            key={screenshot.src}
            type="button"
            onClick={() => setActiveScreenshot(index)}
            aria-label={`Open ${screenshot.alt}`}
            className={`group cursor-pointer ${phoneOffsets[index]}`}
          >
            {/* Inner wrapper handles the hover lift — keeps base translate-y intact */}
            <div className="transition-all duration-500 ease-out group-hover:-translate-y-3 group-hover:scale-[1.04]">
              <div
                className="
                  relative w-full overflow-hidden
                  aspect-[9/19.5]
                  rounded-[2rem]
                  border-[3px] border-zinc-800/90
                  bg-zinc-900
                  shadow-[0_8px_32px_-4px_rgba(0,0,0,0.45)]
                  transition-shadow duration-500
                  group-hover:shadow-[0_20px_56px_-4px_rgba(37,89,56,0.3),0_8px_24px_-4px_rgba(0,0,0,0.5)]
                "
              >
                {/* Notch */}
                <div className="absolute left-1/2 top-[7px] z-10 h-[7px] w-[32px] -translate-x-1/2 rounded-full bg-zinc-900" />
                <Image
                  src={screenshot.src}
                  alt={screenshot.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 33vw, 17vw"
                />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {activeScreenshot !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            onClick={() => setActiveScreenshot(null)}
            aria-label="Close image preview"
          />

          <div className="relative z-10">
            <div
              className="
                relative overflow-hidden
                w-[260px] sm:w-[300px] md:w-[340px]
                aspect-[9/19.5]
                rounded-[3rem]
                border-[4px] border-zinc-700/90
                bg-zinc-900
                shadow-[0_32px_80px_-8px_rgba(0,0,0,0.8)]
              "
            >
              <div className="absolute left-1/2 top-[12px] z-10 h-[9px] w-[42px] -translate-x-1/2 rounded-full bg-zinc-900" />
              <Image
                src={screenshots[activeScreenshot].src}
                alt={screenshots[activeScreenshot].alt}
                fill
                className="object-cover object-top"
                priority
              />
            </div>

            <button
              type="button"
              onClick={() => setActiveScreenshot(null)}
              aria-label="Close"
              className="absolute -right-12 top-0 flex size-9 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
