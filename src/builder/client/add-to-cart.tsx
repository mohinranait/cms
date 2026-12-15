"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CartLine } from "../commerce";
import { useCart } from "./cart";
import { useStore } from "./store-context";

type Props = {
  /** Null when the customer must choose a variant on the product page first */
  line: CartLine | null;
  productUrl: string;
  label: string;
  buyNow?: boolean;
  disabled?: boolean;
  className?: string;
};

/** Add to cart / Buy now. Products with options send the customer to the product page. */
export function AddToCartButton({ line, productUrl, label, buyNow, disabled, className = "" }: Props) {
  const { add } = useCart();
  const { edit } = useStore();
  const router = useRouter();
  const [added, setAdded] = useState(false);

  const onClick = () => {
    if (edit) return;
    if (!line) {
      router.push(productUrl);
      return;
    }
    add(line);
    if (buyNow) {
      router.push("/checkout");
      return;
    }
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <button type="button" className={className} onClick={onClick} disabled={disabled}>
      {added ? "Added ✓" : label}
    </button>
  );
}
