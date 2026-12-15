/**
 * Data model of the page builder, shared by the admin editor and the
 * storefront. Everything here is plain JSON (stored in jsonb columns), so it
 * uses `type` aliases, not interfaces.
 *
 *   Page → Section → Row → Column (1–12 of 12, per device) → Widget
 *
 * Every node has an id (stable across draft/publish, used to select it from
 * the preview) and `settings`: values of the fields its definition declares.
 * A responsive field stores `{ desktop, laptop, tablet, mobile }`; a device
 * without a value inherits from the next larger one.
 */

export const DEVICES = ["desktop", "laptop", "tablet", "mobile"] as const;
export type Device = (typeof DEVICES)[number];

/** Max width of each device; desktop has none. Desktop-first cascade. */
export const DEVICE_MAX_WIDTH: Record<Device, number | null> = {
  desktop: null,
  laptop: 1279,
  tablet: 1023,
  mobile: 767,
};

/** Preview iframe width per device in the editor. */
export const DEVICE_PREVIEW_WIDTH: Record<Device, number | null> = {
  desktop: null,
  laptop: 1100,
  tablet: 820,
  mobile: 390,
};

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type Settings = { [key: string]: Json };
export type Responsive<T extends Json> = Partial<Record<Device, T>>;

export type Spacing = { top: number | null; right: number | null; bottom: number | null; left: number | null };

export type WidgetNode = { id: string; type: string; settings: Settings };
export type ColumnNode = { id: string; settings: Settings; widgets: WidgetNode[] };
export type RowNode = { id: string; settings: Settings; columns: ColumnNode[] };
export type SectionNode = { id: string; settings: Settings; rows: RowNode[] };

/** A page, or the header / footer of a site. */
export type PageDoc = { sections: SectionNode[] };

export type NodeKind = "section" | "row" | "column" | "widget";
export type AnyNode = SectionNode | RowNode | ColumnNode | WidgetNode;

/** Which document of the store a node lives in. */
export type DocScope = "page" | "header" | "footer";

/** Global settings + header + footer of a store for one theme. */
export type SiteDoc = { settings: Settings; header: PageDoc; footer: PageDoc };

/** Built-in pages; "custom" pages are the owner's own (About, Services…). */
export const PAGE_KINDS = [
  "home",
  "shop",
  "category",
  "product",
  "cart",
  "checkout",
  "order-success",
  "account",
  "contact",
  "custom",
] as const;
export type PageKind = (typeof PAGE_KINDS)[number];

/** Built-in pages whose URL is fixed by the storefront. */
export const SYSTEM_PAGES: Record<Exclude<PageKind, "custom">, { title: string; path: string; slug: string }> = {
  home: { title: "Home", path: "/", slug: "" },
  shop: { title: "Shop", path: "/shop", slug: "shop" },
  category: { title: "Category", path: "/category/{slug}", slug: "category" },
  product: { title: "Product details", path: "/products/{slug}", slug: "products" },
  cart: { title: "Cart", path: "/cart", slug: "cart" },
  checkout: { title: "Checkout", path: "/checkout", slug: "checkout" },
  "order-success": { title: "Order success", path: "/order-success", slug: "order-success" },
  account: { title: "Account", path: "/account", slug: "account" },
  contact: { title: "Contact", path: "/contact", slug: "contact" },
};
