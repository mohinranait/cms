"use client";

import { useState } from "react";
import styles from "../landing.module.css";

export interface InfoTab {
  id: string;
  label: string;
  html: string;
  className?: string;
}

// tabs: [{ id, label, html, className }]
export default function InfoTabs({ tabs }: { tabs: InfoTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const current = tabs.find((tab) => tab.id === active) || tabs[0];

  if (!current) return null;

  return (
    <div>
      <div
        role="tablist"
        className={`${styles.noScrollbar} flex gap-6 overflow-x-auto border-b border-[color:var(--l4-line)]`}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === current.id}
            onClick={() => setActive(tab.id)}
            className={`-mb-px shrink-0 border-b-2 pb-3 text-[15px] font-semibold transition ${
              tab.id === current.id
                ? "border-[color:var(--l4-accent)] text-[color:var(--l4-ink)]"
                : "border-transparent text-[color:var(--l4-muted)] hover:text-[color:var(--l4-ink)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="pt-6">
        <div
          className={`${current.className || styles.rich} overflow-x-auto`}
          dangerouslySetInnerHTML={{ __html: current.html }}
        />
      </div>
    </div>
  );
}
