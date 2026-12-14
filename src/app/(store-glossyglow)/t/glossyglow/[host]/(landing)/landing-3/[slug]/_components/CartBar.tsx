"use client";

import { useEffect, useState } from "react";
import { HiArrowRight } from "react-icons/hi2";
import styles from "../landing.module.css";
import { useOrder } from "./OrderContext";
import { formatTk, swatchStyle, toBn } from "./utils";

// Mobile cart bar that mirrors the live selection; hidden near the top and in the checkout
export default function CartBar() {
  const { lines, totalQty, subtotal, hasVariants, options } = useOrder();
  const [scrolled, setScrolled] = useState(false);
  const [checkoutVisible, setCheckoutVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const target = document.getElementById("order");
    const observer = target
      ? new IntersectionObserver(([entry]) => setCheckoutVisible(entry.isIntersecting), {
          rootMargin: "0px 0px -20% 0px",
        })
      : null;
    if (target && observer) observer.observe(target);

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, []);

  const show = scrolled && !checkoutVisible;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-transform duration-300 lg:hidden ${
        show ? "translate-y-0" : "translate-y-[120%]"
      }`}
    >
      <a
        href="#order"
        className="flex items-center gap-3 rounded-2xl bg-[color:var(--l3-dark)] p-2.5 pl-3 text-[color:var(--l3-on-dark)] shadow-2xl"
      >
        {hasVariants && lines.length > 0 && (
          <span className="flex -space-x-2">
            {lines.slice(0, 3).map(({ item }) => (
              <span
                key={item.id}
                className="h-7 w-7 rounded-full ring-2 ring-[color:var(--l3-dark)]"
                style={swatchStyle(item.color, options.indexOf(item))}
              />
            ))}
          </span>
        )}
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-sm font-bold">
            {lines.length ? `${toBn(totalQty)}টি পণ্য · ${formatTk(subtotal)}` : "শেড বেছে নিন"}
          </span>
          <span className="block text-[11px] opacity-60">ক্যাশ অন ডেলিভারি</span>
        </span>
        <span className={`${styles.btn} flex items-center gap-1.5 rounded-xl px-4 py-3 text-sm font-bold`}>
          অর্ডার <HiArrowRight />
        </span>
      </a>
    </div>
  );
}
