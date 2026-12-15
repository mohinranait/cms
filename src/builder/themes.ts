/**
 * Builder themes. A theme is design, not code: default global settings,
 * header and footer templates, starting layouts for each built-in page, and
 * the style of theme parts (product card, category card). Every theme uses
 * the same widgets and page data, so switching themes keeps the content.
 */
import { cloneDoc } from "./document";
import type { PageDoc, PageKind, Settings, SiteDoc } from "./types";

export type ProductCardStyle = "classic" | "glow";
export type CategoryShape = "card" | "round" | "square";

export type BuilderTheme = {
  key: string;
  name: string;
  description: string;
  /** Gallery card colors [background, accent, text] */
  swatch: [string, string, string];
  settings: Settings;
  productCard: ProductCardStyle;
  categoryShape: CategoryShape;
  headers: { key: string; name: string; doc: PageDoc }[];
  footers: { key: string; name: string; doc: PageDoc }[];
  pages: Partial<Record<PageKind, PageDoc>>;
};

// ---- Template helpers (ids are replaced when a template is used) -------------

type W = { type: string; settings?: Settings };
type C = { span: number | Settings; widgets: W[]; settings?: Settings };
type R = { columns: C[]; settings?: Settings };

let seq = 0;
const tid = () => `tpl${(seq++).toString(36)}`;
const span = (s: number | Settings): Settings => ({
  span: typeof s === "number" ? { desktop: s, ...(s <= 3 ? { tablet: 6 } : {}), mobile: 12 } : s,
});

function row(...columns: C[]): R {
  return { columns };
}
const col = (s: number | Settings, ...widgets: W[]): C => ({ span: s, widgets });
const w = (type: string, settings: Settings = {}): W => ({ type, settings });

function section(settings: Settings, ...rows: R[]) {
  return {
    id: tid(),
    settings,
    rows: rows.map((r) => ({
      id: tid(),
      settings: r.settings ?? {},
      columns: r.columns.map((c) => ({ id: tid(), settings: { ...span(c.span), ...(c.settings ?? {}) }, widgets: c.widgets.map((x) => ({ id: tid(), type: x.type, settings: x.settings ?? {} })) })),
    })),
  };
}
const doc = (...sections: ReturnType<typeof section>[]): PageDoc => ({ sections });
const pad = (top: number, bottom = top) => ({ padding: { desktop: { top, right: 16, bottom, left: 16 } } });

const heading = (text: string, extra: Settings = {}) => w("heading", { text, textAlign: { desktop: "center" }, ...extra });
const title = (text: string, link = "", linkText = "View all"): R => ({
  settings: { align: "center" },
  columns: [
    { span: { desktop: 8, mobile: 8 }, widgets: [heading(text, { textAlign: { desktop: "left" }, textSize: { desktop: 28, mobile: 22 } })] },
    { span: { desktop: 4, mobile: 4 }, widgets: link ? [w("button", { text: linkText, link, variant: "link", align: { desktop: "right" } })] : [] },
  ],
});

// ---- Shared page layouts -------------------------------------------------------

function commonPages(accent: Settings = {}): Partial<Record<PageKind, PageDoc>> {
  return {
    shop: doc(section(pad(32), row(col(12, heading("Shop", { textAlign: { desktop: "left" } }), w("shop-main"))))),
    category: doc(section(pad(32), row(col(12, w("shop-main"))))),
    product: doc(section(pad(32), row(col(12, w("product-main", accent))))),
    cart: doc(section(pad(40), row(col(12, heading("Your cart", { textAlign: { desktop: "left" } }), w("cart-main"))))),
    checkout: doc(section(pad(40), row(col(12, heading("Checkout", { textAlign: { desktop: "left" } }), w("checkout-main"))))),
    "order-success": doc(section(pad(64), row(col(12, w("order-success-main"))))),
    account: doc(section(pad(40), row(col(12, w("account-main"))))),
    contact: doc(
      section(
        pad(48),
        row(col(12, heading("Contact us"), w("text", { text: "Questions about an order or a product? Send us a message.", textAlign: { desktop: "center" } }))),
        row(col(5, w("heading", { text: "Reach us", tag: "h3", textSize: { desktop: 22 } }), w("store-info")), col(7, w("contact-form"))),
      ),
    ),
    custom: doc(section(pad(64), row(col(12, heading("About us"), w("text", { text: "Tell your customers who you are and what you stand for.", textAlign: { desktop: "center" } }))))),
  };
}

// ---- Classic (inspired by Akaar Basic) ----------------------------------------

const classic: BuilderTheme = {
  key: "classic",
  name: "Classic",
  description: "Clean general store: search-first header, category grid, product rows.",
  swatch: ["#ffffff", "#111827", "#111827"],
  productCard: "classic",
  categoryShape: "card",
  settings: {
    primary: "#111827",
    primaryText: "#ffffff",
    secondary: "#f59e0b",
    background: "#ffffff",
    surface: "#ffffff",
    text: "#1f2937",
    heading: "#111827",
    muted: "#6b7280",
    border: "#e5e7eb",
    sale: "#dc2626",
    bodyFont: "Inter",
    headingFont: "Inter",
    radius: 10,
    buttonRadius: 8,
  },
  headers: [
    {
      key: "search",
      name: "Logo, search, icons + menu bar",
      doc: doc(
        section(
          { padding: { desktop: { top: 8, right: 16, bottom: 8, left: 16 } }, bgColor: "#111827", textColor: "#ffffff", hidden: { mobile: true } },
          row(col(12, w("text", { text: "Free delivery on orders over 2000 Tk · Call us: 01XXXXXXXXX", textAlign: { desktop: "center" }, textSize: { desktop: 13 } }))),
        ),
        section(
          { padding: { desktop: { top: 14, right: 16, bottom: 14, left: 16 } }, borderWidth: 0 },
          {
            settings: { align: "center", columnGap: { desktop: 24, mobile: 12 } },
            columns: [
              col({ desktop: 3, mobile: 6 }, w("logo")),
              { span: { desktop: 6, mobile: 12 }, settings: { hidden: { mobile: true } }, widgets: [w("search")] },
              { span: { desktop: 3, mobile: 6 }, settings: { direction: "row", hAlign: { desktop: "flex-end" }, gap: { desktop: 20 } }, widgets: [w("account"), w("cart")] },
            ],
          },
        ),
        section(
          { padding: { desktop: { top: 0, right: 16, bottom: 0, left: 16 } }, bgColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb" },
          row(col(12, w("menu", { menu: "main", collapse: "tablet", itemSize: { desktop: 14 }, itemWeight: "500", padding: { desktop: { top: 12, right: 0, bottom: 12, left: 0 } } }))),
        ),
      ),
    },
    {
      key: "simple",
      name: "Logo left, menu, icons right",
      doc: doc(
        section(
          { padding: { desktop: { top: 16, right: 16, bottom: 16, left: 16 } }, borderWidth: 1, borderColor: "#e5e7eb" },
          {
            settings: { align: "center" },
            columns: [col({ desktop: 3, mobile: 6 }, w("logo")), { span: { desktop: 6, mobile: 2 }, widgets: [w("menu", { menu: "main", align: { desktop: "center" } })] }, { span: { desktop: 3, mobile: 4 }, settings: { direction: "row", hAlign: { desktop: "flex-end" } }, widgets: [w("search", { style: "icon" }), w("cart")] }],
          },
        ),
      ),
    },
  ],
  footers: [
    {
      key: "columns",
      name: "Four columns",
      doc: doc(
        section(
          { ...pad(56, 32), bgColor: "#111827", textColor: "#d1d5db" },
          row(
            col(4, w("logo", { textColor: "#ffffff" }), w("store-info", { showAddress: true, textSize: { desktop: 14 } })),
            col(3, w("heading", { text: "Shop", tag: "h4", textSize: { desktop: 16 }, textColor: "#ffffff" }), w("menu", { menu: "footer", direction: "vertical", itemSize: { desktop: 14 }, itemColor: "#d1d5db" })),
            col(2, w("heading", { text: "Help", tag: "h4", textSize: { desktop: 16 }, textColor: "#ffffff" }), w("menu", { menu: "help", direction: "vertical", itemSize: { desktop: 14 }, itemColor: "#d1d5db" })),
            col(3, w("heading", { text: "Newsletter", tag: "h4", textSize: { desktop: 16 }, textColor: "#ffffff" }), w("text", { text: "Offers and new arrivals, once a week.", textSize: { desktop: 14 } }), w("newsletter", { size: "sm" })),
          ),
          { settings: { margin: { desktop: { top: 32, right: null, bottom: null, left: null } }, borderWidth: 0 }, columns: [col(12, w("divider", { color: "#374151" }), w("text", { text: "© Your store. All rights reserved.", textAlign: { desktop: "center" }, textSize: { desktop: 13 } }))] },
        ),
      ),
    },
    {
      key: "minimal",
      name: "Minimal (one line)",
      doc: doc(section({ ...pad(24), borderWidth: 1, borderColor: "#e5e7eb" }, { settings: { align: "center" }, columns: [col(6, w("text", { text: "© Your store", textSize: { desktop: 14 } })), col(6, w("menu", { menu: "footer", align: { desktop: "right" }, collapse: "never", itemSize: { desktop: 14 } }))] })),
    },
  ],
  pages: {
    ...commonPages(),
    home: doc(
      section({ padding: { desktop: { top: 0, right: 0, bottom: 0, left: 0 } }, width: "full" }, row(col(12, w("carousel", { height: { desktop: 480, tablet: 360, mobile: 220 } })))),
      section(pad(48, 24), title("Shop by category", "/shop"), row(col(12, w("categories", { columns: { desktop: 6, tablet: 4, mobile: 3 }, limit: 12 })))),
      section(pad(24), title("New arrivals", "/shop?sort=new"), row(col(12, w("products", { source: "new", limit: 8 })))),
      section({ ...pad(40), bgColor: "#f9fafb" }, row(col(12, w("cards", { columns: { desktop: 3, mobile: 1 }, cardBg: "#ffffff" })))),
      section(pad(40, 24), title("Best sellers", "/shop?sort=best_selling"), row(col(12, w("products", { source: "best_selling", layout: "slider", limit: 10, arrows: true })))),
      section(pad(24, 56), title("Our brands"), row(col(12, w("brands", { layout: "marquee", limit: 16 })))),
    ),
  },
};

// ---- Glow (inspired by Glossy Glow) ---------------------------------------------

const glow: BuilderTheme = {
  key: "glow",
  name: "Glow",
  description: "Soft beauty & lifestyle store: centered logo, round categories, rounded cards.",
  swatch: ["#fff5f7", "#d6336c", "#3f1d2b"],
  productCard: "glow",
  categoryShape: "round",
  settings: {
    primary: "#d6336c",
    primaryText: "#ffffff",
    secondary: "#f8c4d4",
    background: "#fffafb",
    surface: "#ffffff",
    text: "#3f1d2b",
    heading: "#2b1320",
    muted: "#8b6b78",
    border: "#f3d9e2",
    sale: "#d6336c",
    bodyFont: "Poppins",
    headingFont: "Playfair Display",
    radius: 18,
    buttonRadius: 999,
  },
  headers: [
    {
      key: "centered",
      name: "Centered logo, menu below",
      doc: doc(
        section(
          { padding: { desktop: { top: 8, right: 16, bottom: 8, left: 16 } }, bgColor: "#d6336c", textColor: "#ffffff" },
          row(col(12, w("text", { text: "✨ Free gift with every order over 1500 Tk", textAlign: { desktop: "center" }, textSize: { desktop: 13 } }))),
        ),
        section(
          { padding: { desktop: { top: 18, right: 16, bottom: 6, left: 16 }, mobile: { top: 12, right: 16, bottom: 12, left: 16 } } },
          {
            settings: { align: "center" },
            columns: [
              col({ desktop: 4, mobile: 3 }, w("search", { style: "icon" })),
              col({ desktop: 4, mobile: 6 }, w("logo", { align: { desktop: "center" }, height: { desktop: 48, mobile: 36 } })),
              { span: { desktop: 4, mobile: 3 }, settings: { direction: "row", hAlign: { desktop: "flex-end" }, gap: { desktop: 18, mobile: 10 } }, widgets: [w("account", { hidden: { mobile: true } }), w("cart")] },
            ],
          },
          row(col(12, w("menu", { menu: "main", align: { desktop: "center" }, collapse: "tablet", itemTransform: "uppercase", itemSize: { desktop: 13 }, itemLetterSpacing: 1, padding: { desktop: { top: 10, right: 0, bottom: 4, left: 0 } } }))),
        ),
      ),
    },
    {
      key: "split",
      name: "Menu left, logo center, icons right",
      doc: doc(
        section(
          { padding: { desktop: { top: 16, right: 16, bottom: 16, left: 16 } }, bgColor: "#ffffff" },
          { settings: { align: "center" }, columns: [col({ desktop: 5, mobile: 3 }, w("menu", { menu: "main", collapse: "tablet" })), col({ desktop: 2, mobile: 6 }, w("logo", { align: { desktop: "center" } })), { span: { desktop: 5, mobile: 3 }, settings: { direction: "row", hAlign: { desktop: "flex-end" } }, widgets: [w("search", { style: "icon" }), w("cart")] }] },
        ),
      ),
    },
  ],
  footers: [
    {
      key: "soft",
      name: "Soft pink, newsletter first",
      doc: doc(
        section(
          { ...pad(56, 24), bgColor: "#fde8ef" },
          row(col(12, w("heading", { text: "Join the Glow club", textAlign: { desktop: "center" }, textSize: { desktop: 28 } }), w("text", { text: "Beauty tips and members-only offers.", textAlign: { desktop: "center" } }))),
          {
            settings: { margin: { desktop: { top: 8, right: null, bottom: 32, left: null } } },
            columns: [
              { span: { desktop: 4, tablet: 2, mobile: 12 }, settings: { hidden: { mobile: true } }, widgets: [] },
              col({ desktop: 4, tablet: 8, mobile: 12 }, w("newsletter")),
              { span: { desktop: 4, tablet: 2, mobile: 12 }, settings: { hidden: { mobile: true } }, widgets: [] },
            ],
          },
          row(
            col(4, w("logo"), w("store-info", { textSize: { desktop: 14 } })),
            col(4, w("heading", { text: "Explore", tag: "h4", textSize: { desktop: 16 } }), w("menu", { menu: "footer", direction: "vertical", itemSize: { desktop: 14 } })),
            col(4, w("heading", { text: "Help", tag: "h4", textSize: { desktop: 16 } }), w("menu", { menu: "help", direction: "vertical", itemSize: { desktop: 14 } })),
          ),
          row(col(12, w("divider", { color: "#f3c2d2" }), w("text", { text: "© Your store · Made with love", textAlign: { desktop: "center" }, textSize: { desktop: 13 } }))),
        ),
      ),
    },
    {
      key: "dark",
      name: "Dark, three columns",
      doc: doc(
        section(
          { ...pad(48, 24), bgColor: "#2b1320", textColor: "#f3d9e2" },
          row(col(4, w("logo", { textColor: "#ffffff" }), w("store-info")), col(4, w("menu", { menu: "footer", direction: "vertical", itemColor: "#f3d9e2" })), col(4, w("newsletter"))),
          row(col(12, w("text", { text: "© Your store", textAlign: { desktop: "center" }, textSize: { desktop: 13 } }))),
        ),
      ),
    },
  ],
  pages: {
    ...commonPages(),
    home: doc(
      section({ padding: { desktop: { top: 16, right: 16, bottom: 0, left: 16 } } }, row(col(12, w("carousel", { height: { desktop: 520, tablet: 380, mobile: 240 }, radius: { desktop: 24, mobile: 12 }, arrowsPosition: "bottom-right" })))),
      section(pad(48, 24), row(col(12, heading("Shop by category", { textSize: { desktop: 32, mobile: 24 } }))), row(col(12, w("categories", { shape: "round", layout: "slider", columns: { desktop: 7, tablet: 5, mobile: 3 }, limit: 14 })))),
      section(pad(24), row(col(12, heading("Fresh drops", { textSize: { desktop: 32, mobile: 24 } }), w("products", { source: "new", limit: 8, columns: { desktop: 4, tablet: 3, mobile: 2 } }), w("button", { text: "Shop all", link: "/shop", align: { desktop: "center" } })))),
      section(
        { ...pad(56), bgColor: "#fde8ef" },
        { settings: { align: "center" }, columns: [col(6, w("image", { radius: { desktop: 24 } })), col(6, w("heading", { text: "Glow that lasts all day", textSize: { desktop: 36, mobile: 26 } }), w("text", { text: "Gentle formulas, real results. Discover our best-loved skincare.", textSize: { desktop: 17 } }), w("button", { text: "Discover", link: "/shop?sort=best_selling" }))] },
      ),
      section(pad(48, 24), row(col(12, heading("Most loved", { textSize: { desktop: 32, mobile: 24 } }), w("products", { source: "most_loved", layout: "slider", limit: 10, columns: { desktop: 4, tablet: 3, mobile: 2 } })))),
      section(pad(24, 56), row(col(12, w("brands", { layout: "marquee", grayscale: true })))),
    ),
  },
};

export const BUILDER_THEMES: BuilderTheme[] = [classic, glow];

export function getBuilderTheme(key: string | null | undefined): BuilderTheme | null {
  return BUILDER_THEMES.find((t) => t.key === key) ?? null;
}

/** Starting site document (settings, header, footer) for a theme. */
export function defaultSiteDoc(theme: BuilderTheme): SiteDoc {
  return {
    settings: { ...theme.settings },
    header: cloneDoc(theme.headers[0].doc),
    footer: cloneDoc(theme.footers[0].doc),
  };
}

/** Starting layout of a built-in or custom page for a theme. */
export function pageTemplate(theme: BuilderTheme, kind: PageKind): PageDoc {
  const t = theme.pages[kind] ?? theme.pages.custom ?? { sections: [] };
  return cloneDoc(t);
}
