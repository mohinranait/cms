"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  items: ReactNode[];
  autoplay: boolean;
  interval: number;
  arrows: boolean;
  dots: boolean;
  loop: boolean;
  /** Extra class on the root (arrow / dot positions) */
  className?: string;
};

/**
 * Horizontal slider: scroll-snap track (swipe works natively), optional
 * arrows, dots and autoplay. Items per view come from the CSS variable
 * --cols / --per-view set by the widget's responsive settings.
 */
export function Slider({ items, autoplay, interval, arrows, dots, loop, className = "" }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const hovering = useRef(false);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const count = Math.max(1, Math.round(el.scrollWidth / el.clientWidth));
    setPages(count);
    setPage(Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth)));
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);

  const go = useCallback(
    (to: number) => {
      const el = track.current;
      if (!el) return;
      let target = to;
      if (target >= pages) target = loop ? 0 : pages - 1;
      if (target < 0) target = loop ? pages - 1 : 0;
      el.scrollTo({ left: target * el.clientWidth, behavior: "smooth" });
    },
    [pages, loop],
  );

  useEffect(() => {
    if (!autoplay || pages < 2) return;
    const t = window.setInterval(() => {
      if (!hovering.current && !document.hidden) go(page + 1);
    }, Math.max(1000, interval * 1000));
    return () => window.clearInterval(t);
  }, [autoplay, interval, page, pages, go]);

  return (
    <div
      className={`b-slider ${className}`}
      onMouseEnter={() => (hovering.current = true)}
      onMouseLeave={() => (hovering.current = false)}
    >
      <div ref={track} className="b-slider-track">
        {items.map((item, i) => (
          <div key={i} className="b-slider-item">
            {item}
          </div>
        ))}
      </div>
      {arrows && pages > 1 && (
        <div className="b-slider-arrows">
          <button type="button" aria-label="Previous" className="b-arrow b-arrow-prev" onClick={() => go(page - 1)} disabled={!loop && page === 0}>
            ‹
          </button>
          <button type="button" aria-label="Next" className="b-arrow b-arrow-next" onClick={() => go(page + 1)} disabled={!loop && page >= pages - 1}>
            ›
          </button>
        </div>
      )}
      {dots && pages > 1 && (
        <div className="b-dots" role="tablist">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === page} aria-label={`Slide ${i + 1}`} className="b-dot" onClick={() => go(i)} />
          ))}
        </div>
      )}
    </div>
  );
}
