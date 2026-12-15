/** Commerce data from AMS, normalized for the builder storefront. Plain JSON types. */

export type Variant = { id: number; color: string; size: string; price: number; salePrice: number; stock: number };

export type Product = {
  id: string;
  slug: string;
  name: string;
  sku: string;
  image: string | null;
  hoverImage: string | null;
  images: string[];
  price: number;
  oldPrice: number | null;
  discountPercent: number | null;
  rating: number | null;
  ratingCount: number;
  stock: number;
  inStock: boolean;
  category: { name: string; slug: string } | null;
  brand: { id: string; name: string; slug: string } | null;
  shortDescription: string;
  /** HTML from AMS */
  details: string;
  /** HTML from AMS */
  specification: string;
  variants: Variant[];
  metaTitle: string;
  metaDescription: string;
};

export type ProductList = { products: Product[]; page: number; lastPage: number; total: number };

export type Category = { id: string; slug: string; name: string; image: string | null; children: Category[] };
export type Brand = { id: string; slug: string; name: string; logo: string | null };

export type StoreInfo = {
  name: string;
  phone: string;
  email: string;
  address: string;
  insideDhakaCharge: number;
  subDhakaCharge: number;
  outsideDhakaCharge: number;
  freeDeliveryLimit: number;
  guestCheckout: boolean;
};

/** One cart line (kept in the browser). */
export type CartLine = {
  /** AMS variant ("barcode") id */
  variantId: number;
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  variantLabel: string;
  price: number;
  quantity: number;
  stock: number;
};

export function formatPrice(amount: number, symbol = "৳"): string {
  return `${symbol}${Math.round(amount).toLocaleString("en-US")}`;
}

/** The variant to add when the customer didn't choose one. */
export function defaultVariant(p: Product): Variant | null {
  return p.variants.find((v) => v.stock > 0) ?? p.variants[0] ?? null;
}

export function variantLabel(v: Variant): string {
  return [v.color, v.size].filter(Boolean).join(" / ");
}
