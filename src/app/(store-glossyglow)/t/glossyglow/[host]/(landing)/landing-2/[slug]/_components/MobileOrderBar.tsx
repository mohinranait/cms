"use client";

import { useEffect, useState } from "react";
import styles from "../landing.module.css";
import { formatTk, toBn } from "./utils";

// Mobile-only bottom bar, hidden near the top of the page and while the order section is visible
export default function MobileOrderBar({
  price,
  shadeCount,
}: {
  price: number;
  shadeCount: number;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [orderVisible, setOrderVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const target = document.getElementById("order");
    const observer = target
      ? new IntersectionObserver(([entry]) => setOrderVisible(entry.isIntersecting))
      : null;
    if (target && observer) observer.observe(target);

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      className={`fixed inset-x-3 bottom-3 z-40 transition-all duration-300 lg:hidden ${
        scrolled && !orderVisible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-[130%] opacity-0"
      }`}
    >
      <div className="flex items-center gap-3 rounded-full bg-[color:var(--l2-dark)] p-2 pl-5 text-[color:var(--l2-on-dark)] shadow-2xl">
        <div className="min-w-0 flex-1 leading-tight">
          <div className="font-semibold">{formatTk(price)}</div>
          {shadeCount > 1 && (
            <div className="truncate text-xs opacity-60">
              {toBn(shadeCount)}টি শেড থেকে বেছে নিন
            </div>
          )}
        </div>
        <a
          href="#order"
          className={`${styles.btnPrimary} rounded-full px-6 py-3 text-sm font-semibold`}
        >
          অর্ডার করুন
        </a>
      </div>
    </div>
  );
}
