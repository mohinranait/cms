"use client";

import { HiArrowRight } from "react-icons/hi2";
import styles from "../landing.module.css";
import { useOrder } from "./OrderContext";
import ShadePicker from "./ShadePicker";
import { formatTk, toBn } from "./utils";

// Hero purchase panel: pick shades here and carry the selection to checkout
export default function BuyBox() {
  const { hasVariants, options, lines, totalQty, subtotal } = useOrder();

  return (
    <div className="mt-6">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p className="font-bold">
          {hasVariants ? `শেড বেছে নিন (${toBn(options.length)}টি)` : "পরিমাণ"}
        </p>
        {hasVariants && (
          <p className="text-xs text-[color:var(--l3-muted)]">একাধিক শেড নিতে পারবেন</p>
        )}
      </div>

      <ShadePicker />

      <a
        href="#order"
        aria-disabled={!lines.length}
        className={`${styles.btn} mt-5 flex items-center justify-between gap-3 rounded-2xl px-5 py-4 font-bold ${
          lines.length ? "" : "pointer-events-none opacity-50"
        }`}
      >
        <span>
          {lines.length
            ? `${toBn(totalQty)}টি পণ্য নিয়ে অর্ডার করুন`
            : "অন্তত একটি শেড সিলেক্ট করুন"}
        </span>
        <span className="flex items-center gap-2">
          {lines.length > 0 && formatTk(subtotal)}
          <HiArrowRight />
        </span>
      </a>
    </div>
  );
}
