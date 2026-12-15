# AMS API Integration

Amar Solution 360 (AMS) is the source of truth for commerce. This document lists **only endpoints observed in the existing akaar-ecom-* storefronts** (which run in production against AMS). Anything not observed is marked **UNKNOWN** and must be confirmed from the AMS documentation or backend repo before we build on it.

## 1. Connection

| Item | Value |
|---|---|
| Base URL | per store, e.g. `https://software.akaarserver.xyz/api/v5` (`tenant_settings.amsBaseUrl`) |
| Public key header | `AmsPublicKey: <key>` |
| Private key header | `AmsPrivateKey: <key>` (server only) |
| Language header | `lang: en \| bn` |
| Response envelope | `{ data: … }` or paginated `{ data: { data: [...], current_page, last_page, … } }` |
| Invalid public key | AMS answers **HTTP 500**, not 401 (observed) |
| Credential test | `GET info/basic` returns the business; no known way to validate the private key alone (UNKNOWN) |

## 2. Endpoints observed in the ported themes

### Catalogue (public key)
| Purpose | Endpoint |
|---|---|
| All products | `GET products?sort_type=<new\|best_selling\|low_high\|high_low\|randomly>&per_page=&page=` |
| Products by category | `GET products?category_id=<id>&…` |
| Products by brand | `GET products?brand_ids=<id,…>` (used by product listing filters) |
| Product detail | `GET products/<slug>` |
| Best selling | `GET product-bestsale?per_page=` |
| Featured | `GET featured-product?per_page=` |
| Flash sale | `GET product-flash-sale?per_page=` |
| Most loved | `GET most-loved-product?per_page=` |
| New arrivals | `GET products?sort_type=new` |
| Categories | `GET categories?no_child=1`, `GET popular-categories?no_child=1`, `GET category/<slug>` |
| Brands | `GET brands?per_page=` |
| Store info | `GET info/basic`, `GET info/payment-method` |
| Sliders / banners (AMS-managed) | `GET sliders`, `GET banners` |
| Static pages / blogs | `GET pages/<slug>`, `GET pages/<slug>?type=blog` |
| FAQs, outlets, countries, translations | `GET faqs`, `GET outlets`, `GET countries`, `GET translations` |
| Promotions | `GET promotion/buy-x-get-y-s`, `promotion/order-value-discounts`, `promotion/order-value-gifts` |
| Landing pages | `GET products/landing-page-show/<slug>` |
| Search history | `GET popular-search-histories` |

### Customer & orders
| Purpose | Endpoint |
|---|---|
| Login by phone / OTP | `POST login-phone`, `POST verify-otp` |
| Profile | `GET user`, `POST update-profile` |
| Checkout (logged-in) | `POST checkout` |
| Guest checkout | `POST guest-checkout` |
| Incomplete order capture | `POST incomplete-order` |
| Orders | `GET order`, `GET order/show/<id>`, `GET order/show-by-invoice/<invoice>` |
| Wishlist | `GET/POST wishlist` |
| Reviews / Q&A | `POST product-review`, `GET review-details/<id>`, `POST product-questions` |
| Newsletter, contact | `POST newsletter`, `POST contact-message` |
| Support | `GET support-ticket-type`, `POST support-ticket` |
| Affiliate | `affiliate/*` |
| Tracking | `POST visit-history`, `POST server-side-tracking` |

### UNKNOWN — needed before the matching phase
| Need | Needed for |
|---|---|
| **Image upload endpoint** (request format, response `url` + `id`, auth key) | Media (P8) |
| Full checkout payload schema and validation errors | Checkout on core engine (P10) |
| Product search endpoint/params (is it `products?search=`?) | Search (P10) |
| Price range / attribute filters | PLP filters (P10) |
| Variant structure in product detail | PDP (P10) |
| Webhooks or "updated since" for cache invalidation | Caching (P13) |
| Private-key validation endpoint | Settings test |

## 3. Service design (`src/services/ams/`)

Today there are two clients (`services/ams/client.ts` for admin, `themes/shared/ams.ts` for storefront). They will be unified:

```
services/ams/
  client.ts        amsFetch(creds, path, { method, body, usePrivateKey, lang, cache })
  errors.ts        AmsError { status, code: "unauthorized" | "not_found" | "timeout" | "upstream" }
  normalize.ts     AMS JSON → our types (Product, Category, Brand, Money, Image)
  schemas.ts       Zod schemas for AMS responses (lenient: .passthrough(), defaults)
  catalog.ts       listProducts(source, params), getProduct(slug), listCategories, listBrands
  orders.ts        createOrder(payload)  (private key)
  media.ts         uploadImage(file)     (once confirmed)
  sources.ts       PRODUCT_SOURCES registry (below)
  for-store.ts     amsForStore(tenantId) → bound client with decrypted creds, lang, cache tags
```

### Product source registry

The Products widget dropdown is generated from this list, so adding a source is one entry:

```ts
export const PRODUCT_SOURCES = {
  all:          { label: "All products",  path: "products",           params: ["sort"] },
  new:          { label: "New arrivals",  path: "products",           fixed: { sort_type: "new" } },
  best_selling: { label: "Best selling",  path: "product-bestsale" },
  featured:     { label: "Featured",      path: "featured-product" },
  flash_sale:   { label: "Flash sale",    path: "product-flash-sale" },
  most_loved:   { label: "Most loved",    path: "most-loved-product" },
  category:     { label: "Category",      path: "products", requires: "categoryId" },
  brand:        { label: "Brand",         path: "products", requires: "brandId" },
} as const satisfies Record<string, ProductSourceDef>;
```

### Normalised types (what widgets consume)

```ts
type Product  = { id: string; slug: string; name: string; image: string | null; images: string[];
                  price: number; salePrice: number | null; discountPercent: number | null;
                  rating: number | null; inStock: boolean; brand?: { id: string; name: string } };
type Category = { id: string; slug: string; name: string; image: string | null; children?: Category[] };
type Brand    = { id: string; slug: string; name: string; logo: string | null };
```
Ported themes keep using raw AMS JSON; the core engine and new widgets use only normalised types.

## 4. Rules

- Never invent endpoints: new calls are added only after confirming them in AMS docs or a working storefront.
- Private key only in `services/ams` calls with `usePrivateKey: true`, only from server code.
- Every call has a timeout (15 s), returns typed errors, and a widget showing AMS data renders an empty state (visitors) or an editor hint (preview) on failure — never a crashed page.
- Cache: `tenant:<id>:ams:<path>:<hash(params)>`, TTL 5–10 min for lists, 2 min for product detail; tag `tenant:<id>` so "Refresh store data" clears everything for one store.
- Writes (orders) are never cached and are idempotent by an `Idempotency-Key` we generate per checkout attempt (if AMS supports it — UNKNOWN; otherwise we disable double-submit on the client).

## 5. Admin-side proxies

The editor needs live lookups (pick a category/brand/product). These go through authenticated route handlers that resolve the store from the slug and call AMS server-side:

```
GET /api/admin/<store>/ams/categories
GET /api/admin/<store>/ams/brands
GET /api/admin/<store>/ams/products?q=
```
