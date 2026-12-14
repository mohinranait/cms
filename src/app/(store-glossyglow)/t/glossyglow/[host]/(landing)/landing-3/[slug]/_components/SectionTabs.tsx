"use client";

import { useEffect, useRef, useState } from "react";
import styles from "../landing.module.css";

interface TabItem {
  id: string;
  label: string;
}

// Sticky in-page navigation that highlights the section in view
export default function SectionTabs({ tabs }: { tabs: TabItem[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const barRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sections = tabs
      .map((tab) => document.getElementById(tab.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [tabs]);

  // Keep the active tab visible inside the horizontal scroller on mobile
  useEffect(() => {
    // (scrollIntoView would also scroll the page vertically)
    const bar = barRef.current;
    const el = bar?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!bar || !el) return;
    bar.scrollTo({
      left: el.offsetLeft - (bar.clientWidth - el.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <nav
      ref={barRef}
      aria-label="পেজ সেকশন"
      className={`${styles.noScrollbar} relative flex gap-1 overflow-x-auto rounded-full bg-[color:var(--l3-card)] p-1 shadow-sm ring-1 ring-[color:var(--l3-line)]`}
    >
      {tabs.map((tab) => (
        <a
          key={tab.id}
          data-tab={tab.id}
          href={`#${tab.id}`}
          aria-current={active === tab.id ? "true" : undefined}
          className={`${styles.focusRing} shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
            active === tab.id
              ? "bg-[color:var(--l3-dark)] text-[color:var(--l3-on-dark)]"
              : "text-[color:var(--l3-muted)] hover:text-[color:var(--l3-ink)]"
          }`}
        >
          {tab.label}
        </a>
      ))}
    </nav>
  );
}
