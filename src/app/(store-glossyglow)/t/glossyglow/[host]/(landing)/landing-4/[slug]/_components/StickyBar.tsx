"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "../landing.module.css";
import { useOrder } from "./OrderContext";
import { formatTk, toBn } from "./utils";

// Bottom bar shown after the buy panel scrolls away, hidden while the checkout is visible
export default function StickyBar() {
  const { product, lines, totalQty, subtotal } = useOrder();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const panel = document.getElementById("buy-panel");
    const order = document.getElementById("order");
    let panelVisible = true;
    let orderVisible = false;
    const update = () => setShow(!panelVisible && !orderVisible);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === panel) panelVisible = entry.isIntersecting;
        if (entry.target === order) orderVisible = entry.isIntersecting;
      });
      update();
    });
    if (panel) observer.observe(panel);
    if (order) observer.observe(order);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[color:var(--l4-line)] bg-white/95 backdrop-blur transition-transform duration-300 ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:px-6">
        <div className="relative hidden h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[color:var(--l4-subtle)] sm:block">
          {product?.image && <Image src={product.image} alt="" fill sizes="48px" className="object-cover" />}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="hidden truncate text-sm font-medium sm:block">{product?.product_name}</p>
          <p className="text-sm">
            <span className="font-bold">{formatTk(subtotal)}</span>
            <span className="text-[color:var(--l4-muted)]"> · {toBn(totalQty)}টি পণ্য</span>
          </p>
        </div>
        <a
          href={lines.length ? "#order" : "#buy-panel"}
          className={`${styles.btn} shrink-0 rounded-xl px-6 py-3 text-sm font-semibold`}
        >
          {lines.length ? "অর্ডার করুন" : "শেড সিলেক্ট করুন"}
        </a>
      </div>
    </div>
  );
}
