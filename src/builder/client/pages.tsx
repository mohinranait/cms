"use client";

/* eslint-disable @next/next/no-img-element -- product images come from AMS hosts */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { formatPrice, variantLabel, type Product, type StoreInfo } from "../commerce";
import type { Settings } from "../types";
import type { ProductCardStyle } from "../themes";
import { ProductCard } from "../render/product-card";
import { customerAccountAction, customerLogoutAction, placeOrderAction, requestOtpAction, verifyOtpAction, type Customer, type CustomerOrder } from "../server/storefront-actions";
import { loadMoreProductsAction } from "../server/listing-actions";
import { useCart } from "./cart";
import { useStore } from "./store-context";

// ---- Product details ---------------------------------------------------------------

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  if (!images.length) return <div className="pd-main-img pd-noimg" />;
  return (
    <div className="pd-gallery">
      <img src={images[active]} alt={name} className="pd-main-img" />
      {images.length > 1 && (
        <div className="pd-thumbs">
          {images.map((src, i) => (
            <button key={src} type="button" className={`pd-thumb ${i === active ? "is-active" : ""}`} onClick={() => setActive(i)} aria-label={`Image ${i + 1}`}>
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductBuy({ product, addText, buyText, showBuyNow }: { product: Product; addText: string; buyText: string; showBuyNow: boolean }) {
  const { add } = useCart();
  const { currencySymbol, edit } = useStore();
  const router = useRouter();
  const colors = useMemo(() => [...new Set(product.variants.map((v) => v.color).filter(Boolean))], [product]);
  const [color, setColor] = useState(colors[0] ?? "");
  const sizes = useMemo(() => [...new Set(product.variants.filter((v) => !color || v.color === color).map((v) => v.size).filter(Boolean))], [product, color]);
  const [chosenSize, setSize] = useState(sizes[0] ?? "");
  // A size that doesn't exist for the chosen color falls back to the first one.
  const size = sizes.includes(chosenSize) ? chosenSize : (sizes[0] ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const variant = product.variants.find((v) => (!color || v.color === color) && (!size || v.size === size)) ?? product.variants[0];
  const price = variant ? variant.salePrice || variant.price : product.price;
  const stock = variant?.stock ?? product.stock;
  const soldOut = variant ? variant.stock <= 0 : !product.inStock;

  const addLine = () => {
    if (!variant || edit) return false;
    add({ variantId: variant.id, productId: product.id, slug: product.slug, name: product.name, image: product.image, variantLabel: variantLabel(variant), price, quantity: qty, stock: variant.stock });
    return true;
  };

  return (
    <div className="pd-buy">
      <div className="pd-price">
        <span className="pd-price-now">{formatPrice(price, currencySymbol)}</span>
        {product.oldPrice && product.oldPrice > price && <del className="pd-price-old">{formatPrice(product.oldPrice, currencySymbol)}</del>}
        {product.discountPercent ? <span className="pc-badge pd-badge">-{product.discountPercent}%</span> : null}
      </div>
      {colors.length > 0 && (
        <div className="pd-option">
          <span className="pd-option-label">Color: {color}</span>
          <div className="pd-chips">
            {colors.map((c) => (
              <button key={c} type="button" className={`pd-chip ${c === color ? "is-active" : ""}`} onClick={() => setColor(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
      {sizes.length > 0 && (
        <div className="pd-option">
          <span className="pd-option-label">Size: {size}</span>
          <div className="pd-chips">
            {sizes.map((x) => {
              const v = product.variants.find((v) => (!color || v.color === color) && v.size === x);
              return (
                <button key={x} type="button" className={`pd-chip ${x === size ? "is-active" : ""}`} disabled={!!v && v.stock <= 0} onClick={() => setSize(x)}>
                  {x}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="pd-actions">
        <div className="qty">
          <button type="button" aria-label="Less" onClick={() => setQty(Math.max(1, qty - 1))}>
            −
          </button>
          <span aria-live="polite">{qty}</span>
          <button type="button" aria-label="More" onClick={() => setQty(Math.min(stock > 0 ? stock : 99, qty + 1))}>
            +
          </button>
        </div>
        <button
          type="button"
          className="w-btn w-btn-outline w-btn-lg pd-add"
          disabled={soldOut || !variant}
          onClick={() => {
            if (addLine()) {
              setAdded(true);
              window.setTimeout(() => setAdded(false), 1500);
            }
          }}
        >
          {soldOut ? "Sold out" : added ? "Added ✓" : addText}
        </button>
        {showBuyNow && !soldOut && (
          <button type="button" className="w-btn w-btn-solid w-btn-lg pd-buynow" disabled={!variant} onClick={() => addLine() && router.push("/checkout")}>
            {buyText}
          </button>
        )}
      </div>
    </div>
  );
}

export function ProductTabs({ tabs }: { tabs: { key: string; label: string; html: string }[] }) {
  const [active, setActive] = useState(tabs[0]?.key);
  if (!tabs.length) return null;
  return (
    <div className="pd-tabs">
      <div className="pd-tab-list" role="tablist">
        {tabs.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={t.key === active} className={`pd-tab ${t.key === active ? "is-active" : ""}`} onClick={() => setActive(t.key)}>
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} role="tabpanel" hidden={t.key !== active} className="pd-tab-panel rich" dangerouslySetInnerHTML={{ __html: t.html }} />
      ))}
    </div>
  );
}

// ---- Listing: load more / infinite ------------------------------------------------------

export function LoadMore({ query, nextPage, lastPage, mode, s, style, currency }: { query: Record<string, string>; nextPage: number; lastPage: number; mode: "infinite" | "button"; s: Settings; style: ProductCardStyle; currency: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(nextPage);
  const [pending, start] = useTransition();
  const sentinel = useRef<HTMLDivElement>(null);
  const done = page > lastPage;

  const load = () => {
    if (pending || done) return;
    start(async () => {
      const res = await loadMoreProductsAction({ ...query, page: String(page) });
      setProducts((p) => [...p, ...res.products]);
      setPage(res.lastPage >= page + 1 ? page + 1 : res.lastPage + 1);
    });
  };

  useEffect(() => {
    if (mode !== "infinite" || done) return;
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => e[0]?.isIntersecting && load(), { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  });

  return (
    <>
      {products.length > 0 && (
        <div className="b-grid shop-grid shop-more">
          {products.map((p) => (
            <div key={p.id} className="b-grid-item">
              <ProductCard p={p} s={s} style={style} currency={currency} />
            </div>
          ))}
        </div>
      )}
      {!done && (
        <div ref={sentinel} className="shop-loadmore">
          {mode === "button" ? (
            <button type="button" className="w-btn w-btn-outline w-btn-md" onClick={load} disabled={pending}>
              {pending ? "Loading…" : "Load more"}
            </button>
          ) : (
            pending && <span className="b-spinner" aria-label="Loading" />
          )}
        </div>
      )}
    </>
  );
}

export function SortSelect({ value, options }: { value: string; options: { value: string; label: string }[] }) {
  const router = useRouter();
  return (
    <select
      className="shop-sort"
      aria-label="Sort products"
      value={value}
      onChange={(e) => {
        const url = new URL(window.location.href);
        url.searchParams.set("sort", e.target.value);
        url.searchParams.delete("page");
        router.push(url.pathname + url.search);
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function FilterToggle({ children, label }: { children: React.ReactNode; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`shop-filters-wrap ${open ? "is-open" : ""}`}>
      <button type="button" className="shop-filter-toggle w-btn w-btn-outline w-btn-sm" onClick={() => setOpen(!open)} aria-expanded={open}>
        {label}
      </button>
      <div className="shop-filters">{children}</div>
    </div>
  );
}

// ---- Cart ------------------------------------------------------------------------------

export function CartView({ s }: { s: Settings }) {
  const { lines, subtotal, setQuantity, remove } = useCart();
  const { currencySymbol } = useStore();
  const text = (k: string, d: string) => (typeof s[k] === "string" && s[k] ? (s[k] as string) : d);
  if (lines.length === 0) {
    return (
      <div className="cart-empty">
        <p>{text("emptyText", "Your cart is empty.")}</p>
        <Link href="/shop" className="w-btn w-btn-solid w-btn-md">
          {text("continueText", "Continue shopping")}
        </Link>
      </div>
    );
  }
  return (
    <div className="cart">
      <ul className="cart-lines">
        {lines.map((l) => (
          <li key={l.variantId} className="cart-line">
            <Link href={`/products/${l.slug}`} className="cart-thumb">
              {l.image ? <img src={l.image} alt="" /> : <span className="pc-noimg" />}
            </Link>
            <div className="cart-info">
              <Link href={`/products/${l.slug}`} className="cart-name">
                {l.name}
              </Link>
              {l.variantLabel && <span className="cart-variant">{l.variantLabel}</span>}
              <span className="cart-unit">{formatPrice(l.price, currencySymbol)}</span>
            </div>
            <div className="qty">
              <button type="button" aria-label="Less" onClick={() => setQuantity(l.variantId, l.quantity - 1)}>
                −
              </button>
              <span>{l.quantity}</span>
              <button type="button" aria-label="More" onClick={() => setQuantity(l.variantId, l.quantity + 1)}>
                +
              </button>
            </div>
            <span className="cart-total">{formatPrice(l.price * l.quantity, currencySymbol)}</span>
            <button type="button" className="cart-remove" aria-label={`Remove ${l.name}`} onClick={() => remove(l.variantId)}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      <aside className="cart-summary panel">
        <div className="summary-row">
          <span>{text("subtotalText", "Subtotal")}</span>
          <strong>{formatPrice(subtotal, currencySymbol)}</strong>
        </div>
        <p className="muted small">Delivery is calculated at checkout.</p>
        <Link href="/checkout" className="w-btn w-btn-solid w-btn-lg w-full">
          {text("checkoutText", "Proceed to checkout")}
        </Link>
        <Link href="/shop" className="cart-continue">
          {text("continueText", "Continue shopping")}
        </Link>
      </aside>
    </div>
  );
}

// ---- Checkout --------------------------------------------------------------------------

type FormField = { key: string; label: string; placeholder: string; required: boolean; width: string };

export function CheckoutForm({ fields, info, s, loginRequired }: { fields: FormField[]; info: StoreInfo; s: Settings; loginRequired: boolean }) {
  const { lines, subtotal, clear } = useCart();
  const { currencySymbol, edit } = useStore();
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [area, setArea] = useState<"inside dhaka" | "sub dhaka" | "outside dhaka">("inside dhaka");
  const [pending, start] = useTransition();
  const text = (k: string, d: string) => (typeof s[k] === "string" && s[k] ? (s[k] as string) : d);

  const areas = [
    { key: "inside dhaka" as const, label: "Inside Dhaka", charge: info.insideDhakaCharge },
    ...(info.subDhakaCharge ? [{ key: "sub dhaka" as const, label: "Dhaka sub-area", charge: info.subDhakaCharge }] : []),
    { key: "outside dhaka" as const, label: "Outside Dhaka", charge: info.outsideDhakaCharge },
  ];
  const free = info.freeDeliveryLimit > 0 && subtotal >= info.freeDeliveryLimit;
  const delivery = free ? 0 : (areas.find((a) => a.key === area)?.charge ?? 0);

  if (lines.length === 0 && !edit) {
    return (
      <div className="cart-empty">
        <p>Your cart is empty.</p>
        <Link href="/shop" className="w-btn w-btn-solid w-btn-md">
          Continue shopping
        </Link>
      </div>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (edit) return;
    setError("");
    start(async () => {
      const r = await placeOrderAction({ lines: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity, price: l.price })), fields: values, area });
      if (r.ok) {
        clear();
        router.push(`/order-success?invoice=${encodeURIComponent(r.data?.invoice ?? "")}`);
      } else {
        setErrors(r.fieldErrors ?? {});
        setError(r.error ?? "Something went wrong");
      }
    });
  };

  return (
    <form className="checkout" onSubmit={submit} noValidate>
      <div className="checkout-form">
        <h2 className="checkout-title">{text("title", "Shipping details")}</h2>
        {loginRequired && (
          <p className="notice">
            Please <Link href="/account?next=/checkout">log in</Link> to place an order.
          </p>
        )}
        <div className="w-form-grid">
          {fields.map((f) => (
            <label key={f.key} className={`w-field ${f.width === "half" ? "" : "w-field-full"}`}>
              <span className="w-label">
                {f.label}
                {f.required && <span aria-hidden> *</span>}
              </span>
              {f.key === "note" || f.key === "address" ? (
                <textarea rows={f.key === "note" ? 3 : 2} placeholder={f.placeholder} value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} required={f.required} aria-invalid={!!errors[f.key] || undefined} />
              ) : (
                <input
                  type={f.key === "email" ? "email" : f.key.includes("phone") ? "tel" : "text"}
                  autoComplete={f.key === "name" ? "name" : f.key === "phone" ? "tel" : f.key === "email" ? "email" : undefined}
                  placeholder={f.placeholder}
                  value={values[f.key] ?? ""}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                  required={f.required}
                  aria-invalid={!!errors[f.key] || undefined}
                />
              )}
              {errors[f.key] && <span className="w-form-error">{errors[f.key]}</span>}
            </label>
          ))}
        </div>
        <fieldset className="checkout-areas">
          <legend className="w-label">Delivery area</legend>
          {areas.map((a) => (
            <label key={a.key} className={`area ${a.key === area ? "is-active" : ""}`}>
              <input type="radio" name="area" value={a.key} checked={a.key === area} onChange={() => setArea(a.key)} />
              <span>{a.label}</span>
              <strong>{free ? "Free" : formatPrice(a.charge, currencySymbol)}</strong>
            </label>
          ))}
        </fieldset>
        <div className="checkout-payment">
          <span className="w-label">Payment</span>
          <label className="area is-active">
            <input type="radio" checked readOnly />
            <span>Cash on delivery</span>
          </label>
        </div>
      </div>
      <aside className="checkout-summary panel">
        <h2 className="checkout-title">{text("summaryTitle", "Your order")}</h2>
        <ul className="summary-lines">
          {lines.map((l) => (
            <li key={l.variantId}>
              <span>
                {l.name} {l.variantLabel && <small>({l.variantLabel})</small>} × {l.quantity}
              </span>
              <span>{formatPrice(l.price * l.quantity, currencySymbol)}</span>
            </li>
          ))}
        </ul>
        <div className="summary-row">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal, currencySymbol)}</span>
        </div>
        <div className="summary-row">
          <span>Delivery</span>
          <span>{delivery ? formatPrice(delivery, currencySymbol) : "Free"}</span>
        </div>
        <div className="summary-row summary-total">
          <span>Total</span>
          <strong>{formatPrice(subtotal + delivery, currencySymbol)}</strong>
        </div>
        {error && <p className="w-form-error">{error}</p>}
        <button type="submit" className="w-btn w-btn-solid w-btn-lg w-full" disabled={pending || loginRequired}>
          {pending ? "Placing order…" : text("buttonText", "Place order")}
        </button>
      </aside>
    </form>
  );
}

export function ClearCartOnMount(): null {
  const { clear, count } = useCart();
  useEffect(() => {
    if (count > 0) clear();
  }, [clear, count]);
  return null;
}

// ---- Customer account -------------------------------------------------------------------

export function AccountView({ s }: { s: Settings }) {
  const { currencySymbol, edit } = useStore();
  // In the builder the login form is shown; visitors load their account.
  const [data, setData] = useState<{ customer: Customer; orders: CustomerOrder[] } | null | undefined>(edit ? null : undefined);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  const text = (k: string, d: string) => (typeof s[k] === "string" && s[k] ? (s[k] as string) : d);

  useEffect(() => {
    if (edit) return;
    customerAccountAction().then(setData, () => setData(null));
  }, [edit]);

  if (data === undefined) return <div className="b-skeleton" />;

  if (data === null) {
    return (
      <div className="account-login panel">
        <h2 className="checkout-title">{text("loginTitle", "Log in with your phone")}</h2>
        <form
          className="w-form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            if (edit) return;
            setMsg("");
            start(async () => {
              if (step === "phone") {
                const r = await requestOtpAction(phone);
                if (r.ok) setStep("code");
                setMsg(r.ok ? (r.message ?? "") : (r.error ?? ""));
              } else {
                const r = await verifyOtpAction(phone, code);
                if (!r.ok) return setMsg(r.error ?? "");
                const next = new URLSearchParams(window.location.search).get("next");
                if (next?.startsWith("/")) router.push(next);
                else setData(await customerAccountAction());
              }
            });
          }}
        >
          <label className="w-field w-field-full">
            <span className="w-label">Phone number</span>
            <input type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={step === "code"} />
          </label>
          {step === "code" && (
            <label className="w-field w-field-full">
              <span className="w-label">Code from SMS</span>
              <input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
            </label>
          )}
          {msg && <p className="w-field-full muted">{msg}</p>}
          <div className="w-field-full">
            <button type="submit" className="w-btn w-btn-solid w-btn-md w-full" disabled={pending}>
              {pending ? "…" : step === "phone" ? "Send code" : "Log in"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="account">
      <div className="account-head">
        <div>
          <h2 className="checkout-title">{data.customer.name || "My account"}</h2>
          <p className="muted">{data.customer.phone}</p>
        </div>
        <button
          type="button"
          className="w-btn w-btn-outline w-btn-sm"
          onClick={() =>
            start(async () => {
              await customerLogoutAction();
              setData(null);
            })
          }
        >
          Log out
        </button>
      </div>
      <h3>{text("ordersTitle", "My orders")}</h3>
      {data.orders.length === 0 ? (
        <p className="muted">No orders yet.</p>
      ) : (
        <div className="orders">
          {data.orders.map((o) => (
            <div key={o.id} className="order-row panel">
              <span className="order-invoice">#{o.invoice}</span>
              <span className="muted">{o.date.slice(0, 10)}</span>
              <span className="order-status">{o.status}</span>
              <strong>{formatPrice(o.total, currencySymbol)}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
