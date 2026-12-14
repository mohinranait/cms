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

// Shade names have no hex value in the API, so guess a swatch from common
// shade words and fall back to a tone of the theme color.
const SHADE_WORDS: Array<[RegExp, string]> = [
  [/espresso|coffee|mocha|chocolate|choco/i, "#4a2a20"],
  [/cocoa|cococa|brown|bronze|cinnamon/i, "#7b4a37"],
  [/toast|caramel|nude|beige|sand|tan/i, "#b9806a"],
  [/rose ?wood|mauve/i, "#a8656d"],
  [/rosy|rose|blush/i, "#d98a96"],
  [/pink|ribbon|candy/i, "#e58fb0"],
  [/peach|coral|apricot/i, "#f19c7f"],
  [/red|cherry|scarlet/i, "#c5283d"],
  [/berry|plum|wine|burgundy/i, "#7d2449"],
  [/clear|crystal|transparent/i, "#efe7e9"],
];

export const shadeColor = (name?: string | null, index = 0) => {
  const match = SHADE_WORDS.find(([pattern]) => pattern.test(name || ""));
  if (match) return match[1];
  const mix = [85, 65, 45, 30][index % 4];
  return `color-mix(in srgb, var(--l2-primary) ${mix}%, #3a2a2e)`;
};
