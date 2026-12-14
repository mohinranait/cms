"use client";

import type { ReactNode } from "react";
import { useOrder } from "./OrderContext";
import { formatTk, toBn, variantLabel, whatsappUrl } from "./utils";

export const WhatsAppIcon = ({ size = 24, color = "#25D366" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 21l1.65-4.9A8.5 8.5 0 1 1 8 19.4L3 21z" />
    <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-.8.8c-.9-.4-1.6-1.1-2-2l.8-.8-1-2L9 9.5z" fill={color} stroke="none" />
  </svg>
);

interface WhatsAppLinkProps {
  number?: string | null;
  storeName?: string;
  className?: string;
  children: ReactNode;
}

// WhatsApp link whose message lists the current selection
export default function WhatsAppLink({ number, storeName, className, children }: WhatsAppLinkProps) {
  const { product, hasVariants, lines, grandTotal } = useOrder();
  if (!number) return null;

  const items = lines
    .map(({ item, qty }) => `- ${hasVariants ? variantLabel(item) : product?.product_name} × ${toBn(qty)}`)
    .join("\n");
  const text = [
    `হ্যালো ${storeName || ""}, আমি অর্ডার করতে চাই:`,
    product?.product_name,
    items,
    lines.length ? `মোট (ডেলিভারিসহ): ${formatTk(grandTotal)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <a className={className} href={whatsappUrl(number, text)} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
