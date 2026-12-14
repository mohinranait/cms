"use client";

import Image from "next/image";
import styles from "../landing.module.css";
import { maxFor, useOrder } from "./OrderContext";
import { SHOW_PHOTO_EVENT, formatTk, toBn, variantLabel, variantThumb } from "./utils";

// Compact variant picker: tap chips to select several, adjust quantities in the rows below
export default function VariantCards() {
  const { product, options, hasVariants, cart, minQty, setQty, lines, totalQty, subtotal } = useOrder();

  // Show the price once in the header when every variant costs the same
  const samePrice = new Set(options.map((item) => item.discount_selling_price)).size <= 1;
  const first = options[0];

  return (
    <div id="variants">
      <div className={styles.pkgHead}>
        <b>{hasVariants ? `ভ্যারিয়েন্ট বেছে নিন (${toBn(options.length)}টি)` : "পরিমাণ"}</b>
        {hasVariants && <small>একসাথে একাধিক নিতে পারবেন</small>}
      </div>
      {hasVariants && samePrice && first && (
        <p className={styles.pkgPrice}>
          প্রতিটি <b>{formatTk(first.discount_selling_price)}</b>
          {first.selling_price > first.discount_selling_price && <s>{formatTk(first.selling_price)}</s>}
        </p>
      )}

      {hasVariants && (
        <div className={styles.chips} role="group" aria-label="ভ্যারিয়েন্ট">
          {options.map((item) => {
            const qty = cart[item.id] || 0;
            const outOfStock = !(item.stock_qty > 0);
            const sub = outOfStock
              ? "স্টক শেষ"
              : !samePrice
                ? formatTk(item.discount_selling_price)
                : item.stock_qty <= 5
                  ? `মাত্র ${toBn(item.stock_qty)}টি`
                  : null;

            const thumb = variantThumb(product, item);
            return (
              <button
                type="button"
                key={item.id}
                disabled={outOfStock}
                aria-pressed={qty > 0}
                onClick={() => {
                  setQty(item, qty > 0 ? 0 : 1);
                  // Show this shade's photo in the main slider when it is picked
                  if (!qty) window.dispatchEvent(new CustomEvent(SHOW_PHOTO_EVENT, { detail: thumb }));
                }}
                className={`${styles.vchip} ${qty > 0 ? styles.sel : ""}`}
              >
                <span className={styles.vimg}>
                  {thumb && (
                    <Image src={thumb} alt="" fill sizes="42px" className="object-cover" />
                  )}
                </span>
                <span className={styles.vtext}>
                  <span className={styles.vname}>{variantLabel(item)}</span>
                  {sub && <span className={styles.vsub}>{sub}</span>}
                </span>
                {qty > 0 && <span className={styles.vbadge}>{qty > 1 ? `×${toBn(qty)}` : "✓"}</span>}
              </button>
            );
          })}
        </div>
      )}

      {lines.length > 0 ? (
        <div className={styles.picked} aria-live="polite">
          {lines.map(({ item, qty }) => (
            <div key={item.id} className={styles.prow2}>
              <span className={styles.pn}>{hasVariants ? variantLabel(item) : product?.product_name}</span>
              <span className={`${styles.stepper} ${styles.mini}`}>
                <button
                          type="button"
                          aria-label="পরিমাণ কমান"
                          disabled={qty <= minQty}
                          onClick={() => setQty(item, qty - 1)}
                        >
                  −
                </button>
                <output>{toBn(qty)}</output>
                <button
                  type="button"
                  aria-label="পরিমাণ বাড়ান"
                  disabled={qty >= maxFor(item)}
                  onClick={() => setQty(item, qty + 1)}
                >
                  +
                </button>
              </span>
              <span className={styles.pt}>{formatTk(item.discount_selling_price * qty)}</span>
              {hasVariants && (
                <button type="button" className={styles.remove} aria-label="বাদ দিন" onClick={() => setQty(item, 0)}>
                  ×
                </button>
              )}
            </div>
          ))}
          {lines.length > 1 && (
            <div className={styles.pickedFoot}>
              <span>
                {toBn(lines.length)}টি ভ্যারিয়েন্ট · {toBn(totalQty)}টি পণ্য
              </span>
              <b>{formatTk(subtotal)}</b>
            </div>
          )}
        </div>
      ) : (
        <p className={styles.hint}>উপর থেকে এক বা একাধিক ভ্যারিয়েন্ট সিলেক্ট করুন</p>
      )}
    </div>
  );
}
