"use client";

import Image from "next/image";
import { HiMinus, HiPlus, HiCheck, HiArrowRight } from "react-icons/hi2";
import styles from "../landing.module.css";
import { maxFor, useOrder } from "./OrderContext";
import { formatTk, toBn, variantLabel } from "./utils";

// Variants shown as product cards; the selection carries into the checkout
export default function ShadeGrid() {
  const { options, hasVariants, cart, setQty, lines, totalQty, subtotal, product } = useOrder();

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-6">
        {options.map((item) => {
          const qty = cart[item.id] || 0;
          const active = qty > 0;
          const outOfStock = !(item.stock_qty > 0);
          const lowStock = !outOfStock && item.stock_qty <= 3;

          return (
            <div
              key={item.id}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 bg-white transition ${
                active ? "border-[color:var(--l5-accent)]" : "border-[color:var(--l5-line)] hover:border-slate-300"
              }`}
            >
              <div className="relative aspect-square bg-[color:var(--l5-bg)]">
                {product?.image && (
                  <Image
                    src={product.image}
                    alt={variantLabel(item) || product.product_name}
                    fill
                    sizes="(min-width: 992px) 180px, (min-width: 576px) 33vw, 50vw"
                    className={`object-cover transition duration-500 group-hover:scale-105 ${outOfStock ? "grayscale" : ""}`}
                  />
                )}
                {active && (
                  <span className={`${styles.btn} absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full text-xs`}>
                    <HiCheck />
                  </span>
                )}
                {(outOfStock || lowStock) && (
                  <span
                    className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      outOfStock ? "bg-[color:var(--l5-ink)] text-white" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {outOfStock ? "স্টক শেষ" : `মাত্র ${toBn(item.stock_qty)}টি`}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-3">
                <p className="truncate text-sm font-semibold">
                  {hasVariants ? variantLabel(item) : product?.product_name}
                </p>
                <p className="mt-0.5 text-sm">
                  <span className="font-bold">{formatTk(item.discount_selling_price)}</span>
                  {item.selling_price > item.discount_selling_price && (
                    <span className="ml-1.5 text-xs text-[color:var(--l5-muted)] line-through">
                      {formatTk(item.selling_price)}
                    </span>
                  )}
                </p>

                <div className="mt-3">
                  {outOfStock ? (
                    <span className="block rounded-lg bg-[color:var(--l5-bg)] py-2 text-center text-xs text-[color:var(--l5-muted)]">
                      পাওয়া যাচ্ছে না
                    </span>
                  ) : active ? (
                    <div className="flex items-center justify-between rounded-lg border border-[color:var(--l5-line)]">
                      <button
                        type="button"
                        aria-label="কমান"
                        onClick={() => setQty(item, qty - 1)}
                        className="grid h-9 w-9 place-items-center hover:bg-[color:var(--l5-bg)]"
                      >
                        <HiMinus />
                      </button>
                      <span className="text-sm font-bold tabular-nums">{toBn(qty)}</span>
                      <button
                        type="button"
                        aria-label="বাড়ান"
                        disabled={qty >= maxFor(item)}
                        onClick={() => setQty(item, qty + 1)}
                        className="grid h-9 w-9 place-items-center hover:bg-[color:var(--l5-bg)] disabled:opacity-30"
                      >
                        <HiPlus />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setQty(item, 1)}
                      className={`${styles.btnDark} w-full rounded-lg py-2 text-sm font-semibold`}
                    >
                      যোগ করুন
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selection bar */}
      <div className={`${styles.card} ${styles.shadow} mt-6 flex flex-col items-stretch gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`}>
        <div>
          <p className="font-semibold">
            {lines.length
              ? `${toBn(lines.length)}টি শেড · ${toBn(totalQty)}টি পণ্য সিলেক্ট করা হয়েছে`
              : "এখনো কোনো শেড সিলেক্ট করা হয়নি"}
          </p>
          <p className="text-sm text-[color:var(--l5-muted)]">
            {lines.length ? `সাবটোটাল ${formatTk(subtotal)} (ডেলিভারি চার্জ আলাদা)` : "উপরের কার্ড থেকে এক বা একাধিক শেড যোগ করুন"}
          </p>
        </div>
        <a
          href="#order"
          className={`${styles.btn} inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold ${
            lines.length ? "" : "pointer-events-none opacity-50"
          }`}
        >
          চেকআউট করুন <HiArrowRight />
        </a>
      </div>
    </div>
  );
}
