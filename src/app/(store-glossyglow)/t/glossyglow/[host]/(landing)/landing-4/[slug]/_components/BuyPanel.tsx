"use client";

import { HiMinus, HiPlus, HiXMark, HiCheck, HiOutlinePhone } from "react-icons/hi2";
import styles from "../landing.module.css";
import { maxFor, useOrder } from "./OrderContext";
import { formatTk, toBn, variantLabel } from "./utils";

// Variant chips + selected lines with quantity, shared with the checkout below
export default function BuyPanel({ phone }: { phone?: string | null }) {
  const { options, hasVariants, cart, setQty, lines, totalQty, subtotal, product } = useOrder();

  return (
    <div className="mt-6">
      {hasVariants && (
        <>
          <div className="flex items-baseline justify-between">
            <p className="text-sm font-semibold">
              শেড / ভ্যারিয়েন্ট
              <span className="ml-1 font-normal text-[color:var(--l4-muted)]">
                · একাধিক সিলেক্ট করা যাবে
              </span>
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {options.map((item) => {
              const active = cart[item.id] > 0;
              const outOfStock = !(item.stock_qty > 0);
              return (
                <button
                  type="button"
                  key={item.id}
                  disabled={outOfStock}
                  aria-pressed={active}
                  onClick={() => setQty(item, active ? 0 : 1)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition ${
                    active
                      ? "border-[color:var(--l4-accent)] bg-[color:var(--l4-soft)] font-semibold text-[color:var(--l4-accent)]"
                      : "border-[color:var(--l4-line)] hover:border-[color:var(--l4-ink)]"
                  } ${outOfStock ? "cursor-not-allowed text-[color:var(--l4-muted)] line-through opacity-50" : ""}`}
                >
                  {active && <HiCheck />}
                  {variantLabel(item)}
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Selected lines */}
      <div className="mt-5 overflow-hidden rounded-xl border border-[color:var(--l4-line)]">
        {lines.length === 0 ? (
          <p className="px-4 py-4 text-sm text-[color:var(--l4-muted)]">
            উপর থেকে অন্তত একটি শেড সিলেক্ট করুন
          </p>
        ) : (
          <ul className="divide-y divide-[color:var(--l4-line)]">
            {lines.map(({ item, qty }) => (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {hasVariants ? variantLabel(item) : product?.product_name}
                  </p>
                  <p className="text-xs text-[color:var(--l4-muted)]">
                    {formatTk(item.discount_selling_price)}
                    {item.stock_qty > 0 && item.stock_qty <= 3 && (
                      <span className="text-amber-600"> · মাত্র {toBn(item.stock_qty)}টি বাকি</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center rounded-lg border border-[color:var(--l4-line)]">
                  <button
                    type="button"
                    aria-label="কমান"
                    onClick={() => setQty(item, qty - 1)}
                    className="grid h-8 w-8 place-items-center hover:bg-[color:var(--l4-subtle)]"
                  >
                    <HiMinus />
                  </button>
                  <span className="w-7 text-center text-sm font-semibold tabular-nums">{toBn(qty)}</span>
                  <button
                    type="button"
                    aria-label="বাড়ান"
                    disabled={qty >= maxFor(item)}
                    onClick={() => setQty(item, qty + 1)}
                    className="grid h-8 w-8 place-items-center hover:bg-[color:var(--l4-subtle)] disabled:opacity-30"
                  >
                    <HiPlus />
                  </button>
                </div>
                <span className="w-16 text-right text-sm font-semibold">
                  {formatTk(item.discount_selling_price * qty)}
                </span>
                {hasVariants && (
                  <button
                    type="button"
                    aria-label="বাদ দিন"
                    onClick={() => setQty(item, 0)}
                    className="text-[color:var(--l4-muted)] hover:text-[color:var(--l4-ink)]"
                  >
                    <HiXMark />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {lines.length > 0 && (
          <div className="flex justify-between bg-[color:var(--l4-subtle)] px-4 py-2.5 text-sm">
            <span className="text-[color:var(--l4-muted)]">{toBn(totalQty)}টি পণ্য</span>
            <span className="font-bold">{formatTk(subtotal)}</span>
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
        <a
          href="#order"
          className={`${styles.btn} rounded-xl px-6 py-3.5 text-center text-base font-semibold ${
            lines.length ? "" : "pointer-events-none opacity-50"
          }`}
        >
          এখনই অর্ডার করুন
        </a>
        {phone && (
          <a
            href={`tel:${phone}`}
            className={`${styles.btnOutline} inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-semibold`}
          >
            <HiOutlinePhone /> কল করুন
          </a>
        )}
      </div>
    </div>
  );
}
