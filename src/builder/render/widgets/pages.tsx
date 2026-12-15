import Link from "next/link";
import { bool, list, num, str } from "../../fields";
import { cookies } from "next/headers";
import { categories, categoryBySlug, brands, productListing, storeInfo } from "../../server/ams";
import { AccountView, CartView, CheckoutForm, ClearCartOnMount, FilterToggle, LoadMore, ProductBuy, ProductGallery, ProductTabs, SortSelect } from "../../client/pages";
import { formatPrice } from "../../commerce";
import { getStorefront } from "@/features/storefront/server/context";
import { EditorHint } from "../doc";
import { ProductCard } from "../product-card";
import { Collection } from "./basic";
import type { WidgetProps } from "./types";

/** Removes scripts, inline handlers and javascript: URLs from AMS HTML. */
export function sanitizeHtml(html: string): string {
  return html
    .replace(/<\s*(script|style|iframe|object|embed|form|link|meta)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed|form|link|meta)[^>]*\/?>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
}

// ---- Product details -----------------------------------------------------------------

async function ProductMain({ s, ctx }: WidgetProps) {
  const p = ctx.product;
  if (!p) return ctx.site.edit ? <EditorHint>Product details appear here. Connect AMS to see a sample product.</EditorHint> : null;
  const currency = ctx.site.values.currencySymbol;
  const tabs = bool(s.showTabs, true)
    ? [
        ...(p.details ? [{ key: "details", label: "Description", html: sanitizeHtml(p.details) }] : []),
        ...(p.specification ? [{ key: "spec", label: "Specification", html: sanitizeHtml(p.specification) }] : []),
      ]
    : [];
  const related =
    bool(s.showRelated, true) && p.category?.slug
      ? (await productListing({ page: 1, perPage: 9, categoryId: (await categoryBySlug(p.category.slug))?.id })).products.filter((x) => x.id !== p.id).slice(0, 8)
      : [];
  const cardSettings = { showImage: true, showTitle: true, showPrice: true, showOldPrice: true, showBadge: true, showRating: true, showAddToCart: true, layout: "slider", arrows: true, loop: false };

  return (
    <div className="pd">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/shop">Shop</Link>
        {p.category && (
          <>
            {" "}
            / <Link href={`/category/${p.category.slug}`}>{p.category.name}</Link>
          </>
        )}
      </nav>
      <div className={`pd-grid ${str(s.galleryPosition) === "right" ? "pd-gallery-right" : ""}`}>
        <ProductGallery images={p.images} name={p.name} />
        <div className="pd-info">
          {bool(s.showBrand, true) && p.brand?.name && <span className="pd-brand">{p.brand.name}</span>}
          <h1 className="pd-title w-pd-title">{p.name}</h1>
          {bool(s.showRating, true) && p.rating ? (
            <span className="pc-rating">
              <span className="pc-stars">{"★".repeat(Math.round(p.rating))}{"☆".repeat(5 - Math.round(p.rating))}</span> <span className="pc-rating-count">({p.ratingCount})</span>
            </span>
          ) : null}
          <ProductBuy product={p} addText={str(s.addToCartText, "Add to cart")} buyText={str(s.buyNowText, "Buy now")} showBuyNow={bool(s.showBuyNow, true)} />
          {bool(s.showShortDescription, true) && p.shortDescription && <div className="pd-short rich" dangerouslySetInnerHTML={{ __html: sanitizeHtml(p.shortDescription) }} />}
          <dl className="pd-meta">
            {bool(s.showSku, true) && p.sku && (
              <>
                <dt>SKU</dt>
                <dd>{p.sku}</dd>
              </>
            )}
            {bool(s.showCategory, true) && p.category && (
              <>
                <dt>Category</dt>
                <dd>
                  <Link href={`/category/${p.category.slug}`}>{p.category.name}</Link>
                </dd>
              </>
            )}
            {bool(s.showStock, true) && (
              <>
                <dt>Availability</dt>
                <dd>{p.inStock ? "In stock" : "Out of stock"}</dd>
              </>
            )}
          </dl>
          {bool(s.showShare, true) && <ShareLinks name={p.name} slug={p.slug} />}
        </div>
      </div>
      <ProductTabs tabs={tabs} />
      {related.length > 0 && (
        <section className="pd-related">
          <h2 className="pd-related-title">{str(s.relatedTitle, "You may also like")}</h2>
          <div className="w-products" style={{ ["--cols" as string]: 4 }}>
            <Collection s={cardSettings} items={related.map((r) => <ProductCard key={r.id} p={r} s={cardSettings} style={ctx.site.theme.productCard} currency={currency} />)} />
          </div>
        </section>
      )}
      <p className="sr-only">{formatPrice(p.price, currency)}</p>
    </div>
  );
}

async function ShareLinks({ name, slug }: { name: string; slug: string }) {
  const store = await getStorefront();
  const url = encodeURIComponent(`${store.siteUrl}/products/${slug}`);
  const text = encodeURIComponent(name);
  return (
    <div className="pd-share">
      <span>Share:</span>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${url}`} target="_blank" rel="noopener noreferrer">
        Facebook
      </a>
      <a href={`https://wa.me/?text=${text}%20${url}`} target="_blank" rel="noopener noreferrer">
        WhatsApp
      </a>
      <a href={`https://twitter.com/intent/tweet?url=${url}&text=${text}`} target="_blank" rel="noopener noreferrer">
        X
      </a>
    </div>
  );
}

// ---- Shop / category listing ---------------------------------------------------------------

const SORTS = [
  { value: "new", label: "Newest" },
  { value: "best_selling", label: "Best selling" },
  { value: "low_high", label: "Price: low to high" },
  { value: "high_low", label: "Price: high to low" },
];

async function ShopMain({ s, ctx }: WidgetProps) {
  const sp = ctx.searchParams ?? {};
  const perPage = num(s.perPage, 24);
  const page = Math.max(1, Math.min(500, Number(sp.page) || 1));
  const sort = SORTS.some((x) => x.value === sp.sort) ? sp.sort! : "new";
  const category = ctx.categorySlug ? await categoryBySlug(ctx.categorySlug) : null;
  if (ctx.categorySlug && !category && !ctx.site.edit) return <p className="muted">This category doesn’t exist.</p>;
  const query = {
    perPage: String(perPage),
    sort,
    ...(sp.q ? { keyword: sp.q.slice(0, 100) } : {}),
    ...(category ? { categoryId: category.id } : sp.category && /^[\w-]{1,40}$/.test(sp.category) ? { categoryId: sp.category } : {}),
    ...(sp.brand && /^[\w,-]{1,200}$/.test(sp.brand) ? { brandIds: sp.brand } : {}),
    ...(sp.min && /^\d{1,9}$/.test(sp.min) ? { minPrice: sp.min } : {}),
    ...(sp.max && /^\d{1,9}$/.test(sp.max) ? { maxPrice: sp.max } : {}),
  };
  const result = await productListing({ ...query, page, perPage });
  const paging = str(s.paging, ctx.site.values.shopPaging);
  const style = ctx.site.theme.productCard;
  const currency = ctx.site.values.currencySymbol;
  const showFilters = bool(s.showFilters, true);
  const [cats, brandList] = showFilters ? await Promise.all([categories("all"), brands(40)]) : [[], []];

  const pageUrl = (n: number) => {
    const u = new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => typeof e[1] === "string"));
    u.set("page", String(n));
    return `?${u}`;
  };

  const filters = showFilters && (
    <FilterToggle label="Filters">
      <form className="filter-form" method="get">
        {sp.q && <input type="hidden" name="q" value={sp.q} />}
        <input type="hidden" name="sort" value={sort} />
        {cats.length > 0 && (
          <div className="filter-group">
            <h4>Categories</h4>
            <ul>
              {cats.map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.slug}`} className={category?.id === c.id ? "is-active" : ""}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {brandList.length > 0 && (
          <div className="filter-group">
            <h4>Brand</h4>
            <select name="brand" defaultValue={sp.brand ?? ""} aria-label="Brand">
              <option value="">All brands</option>
              {brandList.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="filter-group">
          <h4>Price</h4>
          <div className="filter-price">
            <input type="number" name="min" min={0} placeholder="Min" defaultValue={sp.min ?? ""} aria-label="Minimum price" />
            <input type="number" name="max" min={0} placeholder="Max" defaultValue={sp.max ?? ""} aria-label="Maximum price" />
          </div>
        </div>
        <button type="submit" className="w-btn w-btn-solid w-btn-sm w-full">
          Apply
        </button>
      </form>
    </FilterToggle>
  );

  return (
    <div className={`shop shop-filters-${showFilters ? str(s.filterPosition, "left") : "none"}`}>
      {category && (
        <header className="shop-head">
          <h1 className="shop-title">{category.name}</h1>
          {category.description && <p className="muted">{category.description}</p>}
        </header>
      )}
      {filters}
      <div className="shop-main">
        <div className="shop-bar">
          <span className="muted">
            {sp.q ? `Results for “${sp.q}” · ` : ""}
            {result.total} products
          </span>
          {bool(s.showSort, true) && <SortSelect value={sort} options={SORTS} />}
        </div>
        {result.products.length === 0 ? (
          <p className="muted shop-empty">{ctx.site.store.ams.publicKey ? "No products match." : "Connect AMS to show products."}</p>
        ) : (
          <div className="b-grid shop-grid">
            {result.products.map((p) => (
              <div key={p.id} className="b-grid-item">
                <ProductCard p={p} s={s} style={style} currency={currency} />
              </div>
            ))}
          </div>
        )}
        {paging === "pagination" ? (
          result.lastPage > 1 && (
            <nav className="pager" aria-label="Pages">
              {page > 1 && <Link href={pageUrl(page - 1)}>‹ Prev</Link>}
              {Array.from({ length: result.lastPage }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === result.lastPage || Math.abs(n - page) <= 2)
                .map((n, i, arr) => (
                  <span key={n} className="pager-item">
                    {i > 0 && n - arr[i - 1] > 1 && <span className="pager-gap">…</span>}
                    {n === page ? <span aria-current="page">{n}</span> : <Link href={pageUrl(n)}>{n}</Link>}
                  </span>
                ))}
              {page < result.lastPage && <Link href={pageUrl(page + 1)}>Next ›</Link>}
            </nav>
          )
        ) : (
          <LoadMore query={query} nextPage={page + 1} lastPage={result.lastPage} mode={paging === "button" ? "button" : "infinite"} s={s} style={style} currency={currency} />
        )}
      </div>
    </div>
  );
}

// ---- Cart, checkout, success, account -----------------------------------------------------

function CartMain({ s }: WidgetProps) {
  return <CartView s={s} />;
}

async function CheckoutMain({ s, ctx }: WidgetProps) {
  const info = await storeInfo();
  const fields = list(s.fields)
    .filter((f) => f.enabled !== false)
    .map((f) => ({ key: str(f.key), label: str(f.label), placeholder: str(f.placeholder), required: f.required === true, width: str(f.width, "full") }))
    .filter((f) => f.key);
  const loginRequired = ctx.site.values.checkoutMode === "login" || (ctx.site.values.checkoutMode === "both" && !info.guestCheckout);
  const loggedIn = !!(await cookies()).get("akaar_customer")?.value;
  return <CheckoutForm fields={fields} info={info} s={s} loginRequired={loginRequired && !loggedIn && !ctx.site.edit} />;
}

async function OrderSuccessMain({ s, ctx }: WidgetProps) {
  const invoice = ctx.searchParams?.invoice;
  return (
    <div className="success">
      {!ctx.site.edit && <ClearCartOnMount />}
      <div className="success-icon" aria-hidden>
        ✓
      </div>
      <h1 className="w-success-title">{str(s.title, "Thank you for your order!")}</h1>
      <p className="success-msg">{str(s.message)}</p>
      {bool(s.showSummary, true) && invoice && /^[\w-]{1,40}$/.test(invoice) && (
        <p className="success-invoice">
          Order number: <strong>#{invoice}</strong>
        </p>
      )}
      <Link href="/shop" className="w-btn w-btn-solid w-btn-md">
        {str(s.buttonText, "Continue shopping")}
      </Link>
    </div>
  );
}

function AccountMain({ s }: WidgetProps) {
  return <AccountView s={s} />;
}

export const PAGE_RENDERERS = {
  "product-main": ProductMain,
  "shop-main": ShopMain,
  "cart-main": CartMain,
  "checkout-main": CheckoutMain,
  "order-success-main": OrderSuccessMain,
  "account-main": AccountMain,
};
