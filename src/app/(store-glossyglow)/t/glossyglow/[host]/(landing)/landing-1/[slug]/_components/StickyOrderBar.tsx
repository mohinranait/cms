"use client";

import { useEffect, useState } from "react";
import styles from "../landing.module.css";
import { formatTk } from "./utils";

// Mobile-only bottom bar, hidden near the top of the page and while the order form is visible
export default function StickyOrderBar({
  price,
  oldPrice,
}: {
  price: number;
  oldPrice: number;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const target = document.getElementById("order-now");
    const observer = target
      ? new IntersectionObserver(([entry]) =>
          setFormVisible(entry.isIntersecting),
        )
      : null;
    if (target && observer) observer.observe(target);

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, []);

  const show = scrolled && !formVisible;

  return (
    <div
      className={`${styles.glass} fixed inset-x-0 bottom-0 z-40 border-t border-[color:var(--lp-line)] px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 lg:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="leading-tight">
          {oldPrice > price && (
            <span className="text-xs text-[color:var(--lp-muted)] line-through">
              {formatTk(oldPrice)}
            </span>
          )}
          <div className="text-xl font-bold text-[color:var(--lp-primary)]">
            {formatTk(price)}
          </div>
        </div>
        <a
          href="#order-now"
          className={`${styles.cta} flex-1 rounded-full px-5 py-3.5 text-center font-semibold`}
        >
          এখনই অর্ডার করুন
        </a>
      </div>
    </div>
  );
}
