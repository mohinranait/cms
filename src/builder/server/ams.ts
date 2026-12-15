import "server-only";
import { getStorefront } from "@/features/storefront/server/context";
import { tenantTag } from "@/features/storefront/server/cache";
import type { Category, Brand, Product, ProductList, StoreInfo, Variant } from "../commerce";

/**
 * Read-only AMS calls for the builder storefront: cached per store (tagged
 * with the store's cache tag) and normalized into the types in
 * builder/commerce.ts. Failures return empty results, never throw, so one
 * broken widget doesn't break a page.
 */
async function amsJson(path: string, revalidate = 300): Promise<unknown> {
  const store = await getStorefront();
  if (!store.ams.baseUrl || !store.ams.publicKey) return null;
  try {
    const res = await fetch(`${store.ams.baseUrl.replace(/\/+$/, "")}/${path}`, {
      headers: { Accept: "application/json", AmsPublicKey: store.ams.publicKey, lang: "en" },
      next: { revalidate, tags: [tenantTag(store.tenantId)] },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

type Raw = Record<string, unknown>;
const isObj = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);
const s = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
/** Some AMS fields (phone, email) come as arrays; take the first. */
const first = (v: unknown) => (Array.isArray(v) ? s(v[0]) : s(v));
const n = (v: unknown) => {
  const x = typeof v === "string" ? Number(v) : v;
  return typeof x === "number" && Number.isFinite(x) ? x : 0;
};

/** AMS lists come as `{ data: [...] }` or paginated `{ data: { data: [...], last_page } }`. */
function listOf(json: unknown): { items: Raw[]; page: number; lastPage: number; total: number } {
  const data = isObj(json) ? json.data : null;
  if (Array.isArray(data)) return { items: data.filter(isObj), page: 1, lastPage: 1, total: data.length };
  if (isObj(data) && Array.isArray(data.data)) {
    const items = data.data.filter(isObj);
    return { items, page: n(data.current_page) || 1, lastPage: n(data.last_page) || 1, total: n(data.total) || items.length };
  }
  return { items: [], page: 1, lastPage: 1, total: 0 };
}

function toCategory(c: Raw): Category {
  return {
    id: s(c.id),
    slug: s(c.slug),
    name: s(c.category_name) || s(c.name),
    image: s(c.image) || s(c.icon) || null,
    children: Array.isArray(c.child_categories) ? c.child_categories.filter(isObj).map(toCategory) : [],
  };
}

function toBrand(b: Raw): Brand {
  return { id: s(b.id), slug: s(b.slug), name: s(b.brand_name) || s(b.title) || s(b.name), logo: s(b.brand_image) || s(b.image) || null };
}

export function toProduct(p: Raw): Product {
  const price = n(p.new_price);
  const old = n(p.old_price);
  const photos = Array.isArray(p.photos) ? p.photos.filter(isObj).map((x) => s(x.image)).filter(Boolean) : [];
  const image = s(p.image) || photos[0] || null;
  const variants: Variant[] = Array.isArray(p.barcodes)
    ? p.barcodes.filter(isObj).map((b) => ({
        id: n(b.id),
        color: s(b.color),
        size: s(b.size),
        price: n(b.selling_price),
        salePrice: n(b.discount_selling_price) || n(b.selling_price),
        stock: n(b.stock_qty),
      }))
    : [];
  const category = isObj(p.category) ? { name: s(p.category.category_name), slug: s(p.category.slug) } : null;
  const brand = isObj(p.brand) ? { id: s(p.brand.id), name: s(p.brand.brand_name) || s(p.brand.title), slug: s(p.brand.slug) } : null;
  const rating = n(p.average_rating) || n(p.averate_rating);
  const stock = n(p.stock_qty);
  return {
    id: s(p.id),
    slug: s(p.slug),
    name: s(p.product_name) || s(p.name),
    sku: s(p.sku),
    image,
    hoverImage: s(p.hover_image) || photos[1] || null,
    images: [...new Set([image, ...photos].filter((x): x is string => !!x))],
    price,
    oldPrice: old > price ? old : null,
    discountPercent: n(p.discount_percentage) || (old > price && old > 0 ? Math.round(((old - price) / old) * 100) : null),
    rating: rating || null,
    ratingCount: n(p.total_rating),
    stock,
    inStock: variants.length ? variants.some((v) => v.stock > 0) : stock > 0 || p.stock_qty === undefined,
    category,
    brand,
    shortDescription: s(p.product_short_description),
    details: s(p.details),
    specification: s(p.specification),
    variants,
    metaTitle: s(p.meta_title),
    metaDescription: s(p.meta_description),
  };
}

const PRODUCT_PATHS: Record<string, string> = {
  best_selling: "product-bestsale",
  featured: "featured-product",
  flash_sale: "product-flash-sale",
  most_loved: "most-loved-product",
};

/** Products for a Products widget. */
export async function productsForWidget(opts: { source: string; category?: string; brand?: string; sort?: string; limit: number }): Promise<Product[]> {
  const limit = Math.max(1, Math.min(48, Math.round(opts.limit)));
  const special = PRODUCT_PATHS[opts.source];
  let path: string;
  if (special) {
    path = `${special}?per_page=${limit}`;
  } else {
    const params = new URLSearchParams({ per_page: String(limit), sort_type: opts.source === "new" ? "new" : opts.sort || "new" });
    if (opts.source === "category") {
      if (!opts.category) return [];
      params.set("category_id", opts.category);
    }
    if (opts.source === "brand") {
      if (!opts.brand) return [];
      params.set("brand_ids", opts.brand);
    }
    path = `products?${params}`;
  }
  return listOf(await amsJson(path)).items.slice(0, limit).map(toProduct);
}

export type ListingQuery = {
  page: number;
  perPage: number;
  sort?: string;
  keyword?: string;
  categoryId?: string;
  brandIds?: string;
  minPrice?: string;
  maxPrice?: string;
};

/** A page of products for the shop and category pages. */
export async function productListing(q: ListingQuery): Promise<ProductList> {
  const params = new URLSearchParams({ page: String(q.page), per_page: String(q.perPage), sort_type: q.sort || "new" });
  if (q.keyword) params.set("keyword", q.keyword);
  if (q.categoryId) params.set("category_id", q.categoryId);
  if (q.brandIds) params.set("brand_ids", q.brandIds);
  if (q.minPrice) params.set("min_price", q.minPrice);
  if (q.maxPrice) params.set("max_price", q.maxPrice);
  const list = listOf(await amsJson(`products?${params}`, 120));
  return { products: list.items.map(toProduct), page: list.page, lastPage: list.lastPage, total: list.total };
}

export async function productBySlug(slug: string): Promise<Product | null> {
  if (!/^[\w-]{1,200}$/.test(slug)) return null;
  const json = await amsJson(`products/${encodeURIComponent(slug)}`, 120);
  const data = isObj(json) ? json.data : null;
  return isObj(data) && (data.id || data.slug) ? toProduct(data) : null;
}

export async function categories(source: "all" | "popular" = "all"): Promise<Category[]> {
  const path = source === "popular" ? "popular-categories?no_child=1" : "categories";
  const list = listOf(await amsJson(path, 600)).items.map(toCategory);
  if (source === "popular" && list.length === 0) return categories("all");
  return list;
}

export async function categoryBySlug(slug: string): Promise<(Category & { description: string }) | null> {
  if (!/^[\w-]{1,200}$/.test(slug)) return null;
  const json = await amsJson(`category/${encodeURIComponent(slug)}`, 600);
  const data = isObj(json) ? json.data : null;
  if (!isObj(data)) return null;
  const c = isObj(data.category) ? data.category : data;
  return { ...toCategory(c), description: s(c.description) };
}

export async function brands(limit = 60): Promise<Brand[]> {
  return listOf(await amsJson(`brands?per_page=${Math.min(100, limit)}`, 600)).items.slice(0, limit).map(toBrand);
}

/** Store info from AMS (delivery charges, guest checkout, contact). */
export async function storeInfo(): Promise<StoreInfo> {
  const json = await amsJson("info/basic", 600);
  const d = isObj(json) && isObj(json.data) ? json.data : {};
  return {
    name: s(d.name),
    phone: first(d.phone),
    email: first(d.email),
    address: first(d.address),
    insideDhakaCharge: n(d.inside_dhaka_delivery_charges),
    subDhakaCharge: n(d.sub_dhaka_delivery_charges),
    outsideDhakaCharge: n(d.outside_dhaka_delivery_charges),
    freeDeliveryLimit: n(d.free_delivery_charges_limit),
    guestCheckout: d.guest_checkout === undefined ? true : n(d.guest_checkout) === 1 || d.guest_checkout === true,
  };
}

/** Active payment methods. AMS sends `{ data: { cash_on_delivery: {status, key, title, icon}, bkash: … } }`. */
export async function paymentMethods(): Promise<{ key: string; title: string; icon: string }[]> {
  const json = await amsJson("info/payment-method", 600);
  const data = isObj(json) ? json.data : null;
  const items = Array.isArray(data) ? data.filter(isObj) : isObj(data) ? Object.values(data).filter(isObj) : [];
  return items
    .filter((m) => m.status === undefined || n(m.status) === 1)
    .map((m) => ({ key: s(m.key), title: s(m.title), icon: s(m.icon) || s(m.image) }));
}
