import type { Product } from "@glossyglow/types/product.type";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

// Converts latin digits to Bangla digits, e.g. 1,285 -> ১,২৮৫
export const toBn = (value: unknown) =>
  String(value ?? "").replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

export const formatTk = (value: unknown) =>
  `৳${toBn(Number(value || 0).toLocaleString("en-US"))}`;

// Variants that the customer can pick between (size and/or color set)
export const getVariants = (product?: Partial<Product> | null) =>
  product?.barcodes?.filter((item) => item.size || item.color) || [];
