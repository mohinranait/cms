"use client";

import styles from "../landing.module.css";
import { useOrder } from "./OrderContext";
import WhatsAppLink, { WhatsAppIcon } from "./WhatsAppLink";
import { formatTk, toBn } from "./utils";

export const CartIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="9" cy="20" r="1.4" />
    <circle cx="18" cy="20" r="1.4" />
    <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8a2 2 0 0 0 2-1.5L21.5 8H6" />
  </svg>
);

interface HeroCtaProps {
  price: number;
  oldPrice: number;
  whatsapp: string;
  storeName: string;
}

export default function HeroCta({ price, oldPrice, whatsapp, storeName }: HeroCtaProps) {
  const { lines, totalQty, subtotal, savings } = useOrder();
  const hasSelection = lines.length > 0;

  return (
    <div className={styles.ctaRow}>
      <a href="#orderForm" className={styles.cta}>
        <CartIcon />
        <span>
          এখনই অর্ডার করুন - {formatTk(hasSelection ? subtotal : price)}
          {hasSelection && totalQty > 1 && ` (${toBn(totalQty)}টি)`}
        </span>
        {hasSelection
          ? savings > 0 && <s>{formatTk(subtotal + savings)}</s>
          : oldPrice > price && <s>{formatTk(oldPrice)}</s>}
      </a>

      <WhatsAppLink number={whatsapp} storeName={storeName} className={`${styles.wa} ${styles.dm}`}>
        <WhatsAppIcon />
         WhatsApp Order
      </WhatsAppLink>
    </div>
  );
}
