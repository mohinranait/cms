"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

export type CollectionLayout = "grid" | "slider" | "marquee";

interface CollectionProps {
  items: { key: string | number; node: ReactNode }[];
  layout: CollectionLayout;
  columnsDesktop: number;
  columnsMobile: number;
  /** Gap between items in px */
  gap?: number;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n) || min));

/** Shows items as a grid, a slider with arrows, or an endless auto-scroll row. */
export function Collection({ items, layout, columnsDesktop, columnsMobile, gap = 16 }: CollectionProps) {
  const track = useRef<HTMLDivElement>(null);
  const vars = {
    "--cd": clamp(columnsDesktop, 1, 8),
    "--cm": clamp(columnsMobile, 1, 4),
    "--gap": `${gap}px`,
  } as CSSProperties;

  if (items.length === 0) return null;

  if (layout === "grid") {
    return (
      <div
        style={vars}
        className="grid gap-[var(--gap)] grid-cols-[repeat(var(--cm),minmax(0,1fr))] md:grid-cols-[repeat(var(--cd),minmax(0,1fr))]"
      >
        {items.map((i) => (
          <div key={i.key} className="min-w-0">
            {i.node}
          </div>
        ))}
      </div>
    );
  }

  // Item width so exactly N columns fit, with gaps between them.
  const itemClass =
    "shrink-0 w-[calc((100%-(var(--cm)-1)*var(--gap))/var(--cm))] md:w-[calc((100%-(var(--cd)-1)*var(--gap))/var(--cd))]";

  if (layout === "marquee") {
    // Two copies; the track moves by half its width and loops seamlessly.
    const seconds = Math.max(15, items.length * 4);
    return (
      <div style={vars} className="group overflow-hidden">
        <style>{"@keyframes akaar-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}"}</style>
        <div
          className="flex w-max gap-[var(--gap)] group-hover:[animation-play-state:paused]"
          style={{ animation: `akaar-marquee ${seconds}s linear infinite` }}
        >
          {[...items, ...items].map((i, n) => (
            <div
              key={`${i.key}-${n}`}
              aria-hidden={n >= items.length}
              className="w-[calc(100vw/var(--cm)-var(--gap))] shrink-0 md:w-[calc(min(100vw,1536px)/var(--cd)-var(--gap))]"
            >
              {i.node}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const scroll = (dir: -1 | 1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <div style={vars} className="relative">
      <div
        ref={track}
        className="flex snap-x snap-mandatory gap-[var(--gap)] overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((i) => (
          <div key={i.key} className={`${itemClass} snap-start`}>
            {i.node}
          </div>
        ))}
      </div>
      <button
        type="button"
        aria-label="Previous"
        onClick={() => scroll(-1)}
        className="absolute -left-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-lg shadow md:flex"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Next"
        onClick={() => scroll(1)}
        className="absolute -right-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-lg shadow md:flex"
      >
        ›
      </button>
    </div>
  );
}
