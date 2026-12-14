"use client";

import type { Dispatch, ReactNode, SetStateAction } from "react";
import type { Barcode, ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import { createContext, useContext, useState } from "react";
import { getVariants } from "./utils";

const MAX_PER_ITEM = 10;

export interface OrderContextValue {
  product: ProductDetails;
  options: Barcode[];
  hasVariants: boolean;
  cart: Record<number, number>;
  minQty: number;
  setQty: (item: Barcode, qty: number) => void;
  lines: Array<{ item: Barcode; qty: number }>;
  totalQty: number;
  subtotal: number;
  savings: number;
  shipping: "inside" | "outside";
  setShipping: Dispatch<SetStateAction<"inside" | "outside">>;
  charges: { inside: number; outside: number };
  deliveryCharge: number;
  grandTotal: number;
}

const OrderContext = createContext<OrderContextValue | null>(null);

export const useOrder = () => useContext(OrderContext)!;

export const maxFor = (item?: Barcode | null) =>
  (item?.stock_qty ?? 0) > 0 ? Math.min(MAX_PER_ITEM, item!.stock_qty) : MAX_PER_ITEM;

// Holds the shade selection so the hero picker, checkout and cart bar stay in sync
export default function OrderProvider({
  product,
  settings,
  children,
}: {
  product: ProductDetails;
  settings: Partial<Settings>;
  children: ReactNode;
}) {
  const variants = getVariants(product);
  const hasVariants = variants.length > 0;
  const options = hasVariants ? variants : product?.barcodes?.slice(0, 1) || [];

  // { [barcodeId]: quantity } - every entry with quantity > 0 is ordered
  const [cart, setCart] = useState<Record<number, number>>(() => {
    // Pre-select the first variant that is in stock
    const first = options.find((item) => item.stock_qty > 0);
    return first ? { [first.id]: 1 } : {};
  });
  const [shipping, setShipping] = useState<"inside" | "outside">("inside");

  // A simple product has no chips to re-add it, so its quantity never drops below 1
  const minQty = hasVariants ? 0 : 1;

  const setQty = (item: Barcode, qty: number) => {
    const next = Math.max(minQty, Math.min(maxFor(item), qty));
    setCart((prev) => {
      const copy = { ...prev };
      if (next === 0) delete copy[item.id];
      else copy[item.id] = next;
      return copy;
    });
  };

  const lines = options
    .filter((item) => cart[item.id] > 0)
    .map((item) => ({ item, qty: cart[item.id] }));
  const totalQty = lines.reduce((sum, { qty }) => sum + qty, 0);
  const subtotal = lines.reduce(
    (sum, { item, qty }) => sum + item.discount_selling_price * qty,
    0,
  );
  const savings = lines.reduce(
    (sum, { item, qty }) =>
      sum + Math.max(0, (item.selling_price || 0) - item.discount_selling_price) * qty,
    0,
  );
  const charges = {
    inside: Number(settings?.inside_dhaka_delivery_charges) || 0,
    outside: Number(settings?.outside_dhaka_delivery_charges) || 0,
  };
  const deliveryCharge = charges[shipping];

  const value = {
    product,
    options,
    hasVariants,
    cart,
    minQty,
    setQty,
    lines,
    totalQty,
    subtotal,
    savings,
    shipping,
    setShipping,
    charges,
    deliveryCharge,
    grandTotal: subtotal + deliveryCharge,
  };

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}
