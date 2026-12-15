/* eslint-disable @next/next/no-img-element -- product images come from AMS hosts */
import Link from "next/link";
import { bool, str } from "../fields";
import { defaultVariant, formatPrice, variantLabel, type CartLine, type Product } from "../commerce";
import type { Settings } from "../types";
import type { ProductCardStyle } from "../themes";
import { AddToCartButton } from "../client/add-to-cart";

/** The cart line to add from a card, or null when the customer has to pick options. */
export function quickLine(p: Product): CartLine | null {
  const distinct = new Set(p.variants.map((v) => `${v.color}|${v.size}`));
  if (distinct.size > 1) return null;
  const v = defaultVariant(p);
  if (!v) return null;
  return {
    variantId: v.id,
    productId: p.id,
    slug: p.slug,
    name: p.name,
    image: p.image,
    variantLabel: variantLabel(v),
    price: v.salePrice || p.price,
    quantity: 1,
    stock: v.stock,
  };
}

function Stars({ rating, count }: { rating: number; count: number }) {
  const full = Math.round(rating);
  return (
    <span className="pc-rating" aria-label={`Rated ${rating.toFixed(1)} of 5`}>
      <span className="pc-stars">{"★".repeat(full)}{"☆".repeat(Math.max(0, 5 - full))}</span>
      {count > 0 && <span className="pc-rating-count">({count})</span>}
    </span>
  );
}

/** Product card. Layout comes from the theme (`style`), what it shows from the widget settings. */
export function ProductCard({ p, s, style, currency }: { p: Product; s: Settings; style: ProductCardStyle; currency: string }) {
  const url = `/products/${p.slug}`;
  const line = quickLine(p);
  const soldOut = !p.inStock;
  return (
    <article className={`pc pc-${style}`}>
      {bool(s.showImage, true) && (
        <Link href={url} className="pc-media">
          {p.image ? (
            <>
              <img src={p.image} alt={p.name} loading="lazy" className="pc-img" />
              {bool(s.showHoverImage, true) && p.hoverImage && <img src={p.hoverImage} alt="" loading="lazy" className="pc-img pc-img-hover" />}
            </>
          ) : (
            <span className="pc-noimg" />
          )}
          {bool(s.showBadge, true) && p.discountPercent ? <span className="pc-badge">-{p.discountPercent}%</span> : null}
          {soldOut && <span className="pc-soldout">Sold out</span>}
        </Link>
      )}
      <div className="pc-body">
        {(bool(s.showCategory) && p.category?.name) || (bool(s.showBrand) && p.brand?.name) ? (
          <div className="pc-meta">
            {bool(s.showCategory) && p.category?.name && <span>{p.category.name}</span>}
            {bool(s.showBrand) && p.brand?.name && <span>{p.brand.name}</span>}
          </div>
        ) : null}
        {bool(s.showTitle, true) && (
          <h3 className="pc-title w-card-title">
            <Link href={url}>{p.name}</Link>
          </h3>
        )}
        {bool(s.showRating, true) && p.rating ? <Stars rating={p.rating} count={p.ratingCount} /> : null}
        {bool(s.showPrice, true) && (
          <div className="pc-price">
            <span className="pc-price-now">{formatPrice(p.price, currency)}</span>
            {bool(s.showOldPrice, true) && p.oldPrice ? <del className="pc-price-old">{formatPrice(p.oldPrice, currency)}</del> : null}
          </div>
        )}
        {(bool(s.showAddToCart, true) || bool(s.showBuyNow)) && (
          <div className="pc-actions">
            {bool(s.showAddToCart, true) && (
              <AddToCartButton line={line} productUrl={url} label={soldOut ? "Sold out" : line ? str(s.addToCartText, "Add to cart") : "Choose options"} disabled={soldOut} className="pc-btn" />
            )}
            {bool(s.showBuyNow) && !soldOut && <AddToCartButton line={line} productUrl={url} label={str(s.buyNowText, "Buy now")} buyNow className="pc-btn pc-btn-alt" />}
          </div>
        )}
      </div>
    </article>
  );
}
