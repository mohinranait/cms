import type { Barcode, Product } from "@glossyglow/types/product.type";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

// Converts latin digits to Bangla digits, e.g. 1,285 -> ১,২৮৫
export const toBn = (value: unknown) =>
  String(value ?? "").replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

export const formatTk = (value: unknown) =>
  `৳${toBn(Number(value || 0).toLocaleString("en-US"))}`;

// Variants that the customer can pick between (size and/or color set)
export const getVariants = (product?: Partial<Product> | null) =>
  product?.barcodes?.filter((item) => item.size || item.color) || [];

export const variantLabel = (item?: Partial<Barcode> | null) =>
  [item?.color, item?.size].filter(Boolean).join(" · ");

const stripTags = (html: unknown) =>
  String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

// "<li>High-Shine Finish: Creates glossy lips.</li>" -> { title, text }
export const extractFeatures = (html?: string | null, limit = 6) => {
  if (!html) return [];
  return [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map((m) => stripTags(m[1]))
    .filter(Boolean)
    .slice(0, limit)
    .map((item) => {
      const colon = item.indexOf(":");
      return colon > 0 && colon < 45
        ? { title: item.slice(0, colon).trim(), text: item.slice(colon + 1).trim() }
        : { title: item, text: "" };
    });
};
