"use client";

import { useEffect, useState } from "react";
import { HiArrowRight } from "react-icons/hi2";
import styles from "../landing.module.css";
import { useOrder } from "./OrderContext";
import { formatTk, toBn } from "./utils";

// Mobile bar shown after the hero, hidden while the shade grid or checkout is on screen
export default function StickyBar() {
  const { lines, totalQty, subtotal } = useOrder();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const ids = ["hero", "shades", "order"];
    const visible: Record<string, boolean> = {};
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (visible[entry.target.id] = entry.isIntersecting));
      setShow(!ids.some((id) => visible[id]));
    });
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`fixed inset-x-3 bottom-3 z-40 transition-all duration-300 lg:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[130%] opacity-0"
      }`}
    >
      <a
        href={lines.length ? "#order" : "#shades"}
        className="flex items-center gap-3 rounded-2xl bg-[color:var(--l5-dark)] p-2 pl-4 text-[color:var(--l5-on-dark)] shadow-2xl"
      >
        <span className="min-w-0 flex-1 text-sm">
          {lines.length ? (
            <>
              <b>{formatTk(subtotal)}</b>
              <span className="opacity-70"> · {toBn(totalQty)}টি পণ্য</span>
            </>
          ) : (
            "আপনার শেড বেছে নিন"
          )}
        </span>
        <span className={`${styles.btn} inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold`}>
          {lines.length ? "অর্ডার করুন" : "শেড দেখুন"} <HiArrowRight />
        </span>
      </a>
    </div>
  );
}
