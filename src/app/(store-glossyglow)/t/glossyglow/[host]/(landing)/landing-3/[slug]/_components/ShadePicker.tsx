"use client";

import Image from "next/image";
import { HiMinus, HiPlus, HiCheck } from "react-icons/hi2";
import styles from "../landing.module.css";
import { maxFor, useOrder } from "./OrderContext";
import { formatTk, swatchStyle, toBn, variantLabel } from "./utils";

// Tap a tile to add a shade, then use the stepper for more.
// Several shades can be selected at once.
export default function ShadePicker() {
  const { options, hasVariants, cart, setQty, product } = useOrder();

  return (
    <div
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
      role="group"
      aria-label="শেড সিলেক্ট করুন"
    >
      {options.map((item, index) => {
        const qty = cart[item.id] || 0;
        const active = qty > 0;
        const outOfStock = !(item.stock_qty > 0);
        const name = hasVariants ? variantLabel(item) : product?.product_name;

        return (
          <div
            key={item.id}
            className={`relative rounded-2xl border-2 p-2.5 transition ${
              active
                ? "border-[color:var(--l3-primary)] bg-[color:var(--l3-soft)]"
                : "border-[color:var(--l3-line)] bg-[color:var(--l3-card)]"
            } ${outOfStock ? "opacity-50" : ""}`}
          >
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => setQty(item, active ? 0 : 1)}
              aria-pressed={active}
              aria-label={`${name}${active ? " - বাদ দিন" : " - যোগ করুন"}`}
              className={`${styles.focusRing} flex w-full items-center gap-2.5 rounded-xl text-left disabled:cursor-not-allowed`}
            >
              <span
                className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10"
                style={hasVariants ? swatchStyle(item.color, index) : undefined}
              >
                {!hasVariants && product?.image && (
                  <Image src={product.image} alt="" fill sizes="36px" className="object-cover" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-bold leading-tight">{name}</span>
                <span className="block text-xs text-[color:var(--l3-muted)]">
                  {outOfStock
                    ? "স্টক শেষ"
                    : item.stock_qty <= 3
                      ? `মাত্র ${toBn(item.stock_qty)}টি`
                      : formatTk(item.discount_selling_price)}
                </span>
              </span>
              {active && (
                <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[color:var(--l3-primary)] text-[11px] text-[color:var(--l3-on-primary)]">
                  <HiCheck />
                </span>
              )}
            </button>

            {active && (
              <div className="mt-2 flex items-center justify-between rounded-xl bg-[color:var(--l3-card)] p-0.5 ring-1 ring-[color:var(--l3-line)]">
                <button
                  type="button"
                  aria-label="কমান"
                  onClick={() => setQty(item, qty - 1)}
                  className={`${styles.focusRing} grid h-8 w-8 place-items-center rounded-lg hover:bg-[color:var(--l3-soft)]`}
                >
                  <HiMinus />
                </button>
                <span
                  key={qty}
                  className={`${styles.pop} text-sm font-bold tabular-nums`}
                  aria-live="polite"
                >
                  {toBn(qty)}
                </span>
                <button
                  type="button"
                  aria-label="বাড়ান"
                  disabled={qty >= maxFor(item)}
                  onClick={() => setQty(item, qty + 1)}
                  className={`${styles.focusRing} grid h-8 w-8 place-items-center rounded-lg hover:bg-[color:var(--l3-soft)] disabled:opacity-30`}
                >
                  <HiPlus />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
