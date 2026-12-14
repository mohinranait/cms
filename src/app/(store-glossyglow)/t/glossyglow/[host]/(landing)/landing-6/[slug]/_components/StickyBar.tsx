"use client";

import { useEffect, useState } from "react";
import styles from "../landing.module.css";
import { useOrder } from "./OrderContext";
import { formatTk } from "./utils";

// Mobile bottom bar from the reference; hidden while the order form is on screen
export default function StickyBar() {
  const { grandTotal } = useOrder();
  const [hide, setHide] = useState(false);

  useEffect(() => {
    const form = document.getElementById("orderForm");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setHide(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`${styles.sticky} ${hide ? styles.hide : ""}`}>
      <div className={styles.stickyIn}>
        <div>
          <small>মোট (ডেলিভারিসহ):</small>
          <b>{formatTk(grandTotal)}</b>
        </div>
        <a href="#orderForm">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 7h12l1 14H5z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
          অর্ডার করুন
        </a>
      </div>
    </div>
  );
}
