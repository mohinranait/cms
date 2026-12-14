"use client";

import { useEffect, useState } from "react";
import type { BlockInstance, SettingsValues } from "@/features/theme/types";
import { BannerContent, type ContentStyle } from "./content";

/** Owner-made slides (blocks) with optional auto-rotate. */
export function Slideshow({
  settings,
  blocks,
  style,
}: {
  settings: SettingsValues;
  blocks: BlockInstance[];
  style: ContentStyle;
}) {
  const [index, setIndex] = useState(0);
  const count = blocks.length;
  const autoplay = settings.autoplay !== false && count > 1;
  const interval = Math.max(3, Number(settings.interval) || 5) * 1000;

  useEffect(() => {
    if (!autoplay) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(t);
  }, [autoplay, count, interval]);

  if (count === 0) return null;
  const current = Math.min(index, count - 1);

  return (
    <section className="relative">
      {blocks.map((b, i) => (
        <div key={b.id} className={i === current ? "block" : "hidden"} aria-hidden={i !== current}>
          <BannerContent
            settings={{ ...b.settings, height: settings.height }}
            style={style}
            overlay={b.settings.image ? 30 : 0}
          />
        </div>
      ))}
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-lg"
            onClick={() => setIndex((current - 1 + count) % count)}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-lg"
            onClick={() => setIndex((current + 1) % count)}
          >
            ›
          </button>
          <div className="absolute bottom-4 left-0 right-0 z-20 flex justify-center gap-2">
            {blocks.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${i === current ? "w-6 bg-white" : "w-2 bg-white/60"}`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
