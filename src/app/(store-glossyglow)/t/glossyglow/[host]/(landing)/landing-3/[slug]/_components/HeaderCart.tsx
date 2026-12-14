"use client";

import { HiOutlineShoppingBag } from "react-icons/hi2";
import styles from "../landing.module.css";
import { useOrder } from "./OrderContext";
import { toBn } from "./utils";

export default function HeaderCart() {
  const { totalQty } = useOrder();

  return (
    <a
      href="#order"
      className={`${styles.btn} relative inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold`}
    >
      <HiOutlineShoppingBag className="text-lg" />
      <span className="hidden sm:inline">অর্ডার করুন</span>
      {totalQty > 0 && (
        <span
          key={totalQty}
          className={`${styles.pop} grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-white px-1 text-[11px] font-extrabold text-[color:var(--l3-ink)]`}
        >
          {toBn(totalQty)}
        </span>
      )}
    </a>
  );
}
