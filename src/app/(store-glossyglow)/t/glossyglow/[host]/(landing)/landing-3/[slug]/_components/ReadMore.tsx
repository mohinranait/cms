"use client";

import { useState } from "react";
import { HiChevronDown } from "react-icons/hi2";
import styles from "../landing.module.css";

// Long admin HTML collapsed to a preview so it doesn't push the order form far down
export default function ReadMore({
  html,
  collapsedHeight = 280,
}: {
  html: string;
  collapsedHeight?: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div
        className={`${styles.rich} ${open ? "" : styles.fade} overflow-hidden`}
        style={open ? undefined : { maxHeight: collapsedHeight }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`${styles.focusRing} mt-3 inline-flex items-center gap-1.5 rounded-full bg-[color:var(--l3-bg)] px-4 py-2 text-sm font-bold`}
      >
        {open ? "কম দেখুন" : "বিস্তারিত পড়ুন"}
        <HiChevronDown className={`transition ${open ? "rotate-180" : ""}`} />
      </button>
    </div>
  );
}
