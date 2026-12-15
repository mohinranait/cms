"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import type { MenuItem } from "@/features/menus/types";
import { formatPrice } from "../commerce";
import { sendContactMessageAction, subscribeNewsletterAction } from "../server/storefront-actions";
import { useCart } from "./cart";
import { useStore } from "./store-context";

// ---- Menu -------------------------------------------------------------------------

function MenuLink({ item, className }: { item: MenuItem; className: string }) {
  if (!item.url) return <span className={className}>{item.label}</span>;
  if (item.url.startsWith("/") && !item.newTab) {
    return (
      <Link href={item.url} className={className}>
        {item.label}
      </Link>
    );
  }
  return (
    <a href={item.url} className={className} target={item.newTab ? "_blank" : undefined} rel={item.newTab ? "noopener noreferrer" : undefined}>
      {item.label}
    </a>
  );
}

function MenuTree({ items, level = 0 }: { items: MenuItem[]; level?: number }) {
  return (
    <ul className={level === 0 ? "w-menu-list" : "w-menu-sub"}>
      {items.map((item) => (
        <li key={item.id} className={`w-menu-item ${item.children.length ? "has-children" : ""}`}>
          <MenuLink item={item} className="w-menu-link" />
          {item.children.length > 0 && <MenuTree items={item.children} level={level + 1} />}
        </li>
      ))}
    </ul>
  );
}

/** Horizontal (with dropdowns) or vertical menu; collapses into a ☰ drawer on smaller devices. */
export function MenuNav({ items, direction, collapse }: { items: MenuItem[]; direction: string; collapse: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Close the drawer after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <nav className={`w-menu w-menu-${direction} w-collapse-${direction === "horizontal" ? collapse : "never"}`} aria-label="Menu">
      <button type="button" className="w-menu-toggle" aria-expanded={open} aria-label="Open menu" onClick={() => setOpen(true)}>
        <span aria-hidden>☰</span>
      </button>
      <div className="w-menu-inline">
        <MenuTree items={items} />
      </div>
      {open && (
        <div className="w-drawer" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="w-drawer-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="w-drawer-panel">
            <button type="button" className="w-drawer-close" aria-label="Close menu" onClick={() => setOpen(false)}>
              ✕
            </button>
            <MenuTree items={items} />
          </div>
        </div>
      )}
    </nav>
  );
}

// ---- Search -------------------------------------------------------------------------

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export function SearchBox({ placeholder, iconOnly }: { placeholder: string; iconOnly: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(!iconOnly);
  const [q, setQ] = useState("");
  const { edit } = useStore();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (edit) return;
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
    if (iconOnly) setOpen(false);
  };
  if (!open) {
    return (
      <button type="button" className="w-icon-btn" aria-label="Search" onClick={() => setOpen(true)}>
        <SearchIcon />
      </button>
    );
  }
  return (
    <form role="search" className={`w-search-form ${iconOnly ? "w-search-pop" : ""}`} onSubmit={submit}>
      <input type="search" name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label="Search products" autoFocus={iconOnly} />
      <button type="submit" aria-label="Search">
        <SearchIcon />
      </button>
      {iconOnly && (
        <button type="button" className="w-search-close" aria-label="Close search" onClick={() => setOpen(false)}>
          ✕
        </button>
      )}
    </form>
  );
}

// ---- Cart icon -------------------------------------------------------------------------

export function CartIcon({ label, showCount, showTotal }: { label: string; showCount: boolean; showTotal: boolean }) {
  const { count, subtotal } = useCart();
  const { currencySymbol } = useStore();
  return (
    <Link href="/cart" className="w-icon-link" aria-label={`Cart, ${count} items`}>
      <span className="w-icon">
        <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M6 7h12l-1 13H7L6 7Z" />
          <path d="M9 7a3 3 0 0 1 6 0" />
        </svg>
        {showCount && count > 0 && <span className="w-count">{count > 99 ? "99+" : count}</span>}
      </span>
      {label && <span className="w-icon-label">{label}</span>}
      {showTotal && <span className="w-icon-label">{formatPrice(subtotal, currencySymbol)}</span>}
    </Link>
  );
}

// ---- Forms -------------------------------------------------------------------------------

export function NewsletterForm({ placeholder, buttonText, successText, buttonClass }: { placeholder: string; buttonText: string; successText: string; buttonClass: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<{ ok?: boolean; msg?: string }>({});
  const [pending, start] = useTransition();
  const { edit } = useStore();
  if (state.ok) return <p className="w-form-success">{successText}</p>;
  return (
    <form
      className="w-newsletter"
      onSubmit={(e) => {
        e.preventDefault();
        if (edit) return;
        start(async () => {
          const r = await subscribeNewsletterAction(email);
          setState(r.ok ? { ok: true } : { msg: r.error });
        });
      }}
    >
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={placeholder} aria-label="Email address" />
      <button type="submit" className={buttonClass} disabled={pending}>
        {pending ? "…" : buttonText}
      </button>
      {state.msg && <p className="w-form-error">{state.msg}</p>}
    </form>
  );
}

export function ContactForm({ buttonText, successText, buttonClass }: { buttonText: string; successText: string; buttonClass: string }) {
  const [values, setValues] = useState({ name: "", phone: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const { edit } = useStore();
  if (done) return <p className="w-form-success">{successText}</p>;
  const field = (key: keyof typeof values, label: string, type = "text", textarea = false) => (
    <label className={`w-field ${textarea ? "w-field-full" : ""}`}>
      <span className="w-label">{label}</span>
      {textarea ? (
        <textarea rows={5} value={values[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} aria-invalid={!!errors[key] || undefined} />
      ) : (
        <input type={type} value={values[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} aria-invalid={!!errors[key] || undefined} />
      )}
      {errors[key] && <span className="w-form-error">{errors[key]}</span>}
    </label>
  );
  return (
    <form
      className="w-form-grid"
      onSubmit={(e) => {
        e.preventDefault();
        if (edit) return;
        start(async () => {
          const r = await sendContactMessageAction(values);
          if (r.ok) setDone(true);
          else {
            setErrors(r.fieldErrors ?? {});
            setError(r.error ?? "Something went wrong");
          }
        });
      }}
    >
      {field("name", "Name")}
      {field("phone", "Phone", "tel")}
      {field("email", "Email (optional)", "email")}
      {field("subject", "Subject (optional)")}
      {field("message", "Message", "text", true)}
      {error && <p className="w-form-error w-field-full">{error}</p>}
      <div className="w-field-full">
        <button type="submit" className={buttonClass} disabled={pending}>
          {pending ? "Sending…" : buttonText}
        </button>
      </div>
    </form>
  );
}
