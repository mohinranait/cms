/**
 * Global theme settings (Theme settings in the editor): brand, colors,
 * fonts, layout, buttons, shop and checkout behaviour and SEO defaults.
 * They become CSS variables that every widget and theme part reads.
 */
import { FONTS, fieldValue, isResponsiveValue, num, str, type FieldDef } from "./fields";
import { allWidgets } from "./document";
import type { Json, PageDoc, Settings } from "./types";

const color = (key: string, label: string, group: string, def: string): FieldDef => ({ key, label, type: "color", tab: "style", group, default: def });

export const SITE_FIELDS: FieldDef[] = [
  { key: "logo", label: "Logo", type: "image", tab: "content", group: "Brand", default: "" },
  { key: "favicon", label: "Favicon", type: "image", tab: "content", group: "Brand", default: "", help: "A square PNG, 64×64 or larger." },

  color("primary", "Primary", "Colors", "#111827"),
  color("primaryText", "Text on primary", "Colors", "#ffffff"),
  color("secondary", "Secondary", "Colors", "#f59e0b"),
  color("background", "Page background", "Colors", "#ffffff"),
  color("surface", "Cards & panels", "Colors", "#ffffff"),
  color("text", "Text", "Colors", "#1f2937"),
  color("heading", "Headings", "Colors", "#111827"),
  color("muted", "Muted text", "Colors", "#6b7280"),
  color("border", "Borders", "Colors", "#e5e7eb"),
  color("sale", "Sale price & badges", "Colors", "#dc2626"),
  color("link", "Links", "Colors", ""),

  { key: "bodyFont", label: "Body font", type: "font", tab: "style", group: "Typography", default: "Inter" },
  { key: "headingFont", label: "Heading font", type: "font", tab: "style", group: "Typography", default: "Inter" },
  { key: "baseSize", label: "Base text size", type: "number", tab: "style", group: "Typography", default: 15, min: 12, max: 22, unit: "px" },
  { key: "headingWeight", label: "Heading weight", type: "select", tab: "style", group: "Typography", default: "700", options: ["400", "500", "600", "700", "800"].map((v) => ({ value: v, label: v })) },
  { key: "lineHeight", label: "Line height", type: "number", tab: "style", group: "Typography", default: 1.6, min: 1, max: 2.2, step: 0.05 },

  { key: "containerWidth", label: "Container width", type: "number", tab: "style", group: "Layout", default: 1280, min: 720, max: 2000, unit: "px" },
  { key: "radius", label: "Corner radius (cards, images)", type: "number", tab: "style", group: "Layout", default: 10, min: 0, max: 40, unit: "px" },
  { key: "buttonRadius", label: "Button radius", type: "number", tab: "style", group: "Buttons", default: 8, min: 0, max: 60, unit: "px" },
  { key: "buttonUppercase", label: "Uppercase buttons", type: "toggle", tab: "style", group: "Buttons", default: false },

  {
    key: "shopPaging",
    label: "Shop pages load",
    type: "select",
    tab: "content",
    group: "Shop",
    default: "pagination",
    options: [
      { value: "pagination", label: "Page numbers" },
      { value: "infinite", label: "Infinite scroll" },
      { value: "button", label: "Load more button" },
    ],
    help: "Default for product listings; each listing can change it.",
  },
  { key: "currencySymbol", label: "Currency symbol", type: "text", tab: "content", group: "Shop", default: "৳", max: 6 },
  {
    key: "checkoutMode",
    label: "Checkout",
    type: "select",
    tab: "content",
    group: "Checkout",
    default: "both",
    options: [
      { value: "both", label: "Guest or logged-in (as set in AMS)" },
      { value: "guest", label: "Guest checkout only" },
      { value: "login", label: "Customers must log in" },
    ],
  },

  { key: "seoTitle", label: "Default page title", type: "text", tab: "content", group: "SEO", default: "", max: 120, help: "Empty uses the store name." },
  { key: "seoDescription", label: "Default description", type: "text", tab: "content", group: "SEO", default: "", multiline: true, max: 300 },
  { key: "seoImage", label: "Share image", type: "image", tab: "content", group: "SEO", default: "" },
];

export type SiteValues = {
  logo: string;
  favicon: string;
  currencySymbol: string;
  shopPaging: string;
  checkoutMode: "both" | "guest" | "login";
  seoTitle: string;
  seoDescription: string;
  seoImage: string;
  bodyFont: string;
  headingFont: string;
};

export function siteValues(settings: Settings): SiteValues {
  const v = (key: string) => {
    const f = SITE_FIELDS.find((x) => x.key === key)!;
    return fieldValue(settings, f);
  };
  const mode = str(v("checkoutMode"));
  return {
    logo: str(v("logo")),
    favicon: str(v("favicon")),
    currencySymbol: str(v("currencySymbol"), "৳"),
    shopPaging: str(v("shopPaging"), "pagination"),
    checkoutMode: mode === "guest" || mode === "login" ? mode : "both",
    seoTitle: str(v("seoTitle")),
    seoDescription: str(v("seoDescription")),
    seoImage: str(v("seoImage")),
    bodyFont: str(v("bodyFont"), "Inter"),
    headingFont: str(v("headingFont"), "Inter"),
  };
}

/** CSS variables of the settings (consumed by builder/storefront.css). */
export function siteVars(settings: Settings): Record<string, string | null> {
  const v = (key: string): Json => fieldValue(settings, SITE_FIELDS.find((f) => f.key === key)!);
  const c = (key: string) => {
    const x = v(key);
    return typeof x === "string" && x ? x : null;
  };
  const font = (key: string) => {
    const x = str(v(key));
    return x ? `"${x}", ui-sans-serif, system-ui, sans-serif` : null;
  };
  return {
    "--s-primary": c("primary"),
    "--s-on-primary": c("primaryText"),
    "--s-secondary": c("secondary"),
    "--s-bg": c("background"),
    "--s-surface": c("surface"),
    "--s-text": c("text"),
    "--s-heading": c("heading"),
    "--s-muted": c("muted"),
    "--s-border": c("border"),
    "--s-sale": c("sale"),
    "--s-link": c("link"),
    "--s-font-body": font("bodyFont"),
    "--s-font-heading": font("headingFont"),
    "--s-text-base": `${num(v("baseSize"), 15)}px`,
    "--s-heading-weight": str(v("headingWeight"), "700"),
    "--s-line-height": String(num(v("lineHeight"), 1.6)),
    "--s-container": `${num(v("containerWidth"), 1280)}px`,
    "--s-radius": `${num(v("radius"), 10)}px`,
    "--s-btn-radius": `${num(v("buttonRadius"), 8)}px`,
    "--s-btn-transform": v("buttonUppercase") === true ? "uppercase" : "none",
  };
}

/** Google Fonts used by the settings and by any widget's font fields. */
export function fontsInUse(settings: Settings, ...docs: PageDoc[]): string[] {
  const fonts = new Set<string>();
  const add = (x: Json | undefined) => {
    if (typeof x === "string" && (FONTS as readonly string[]).includes(x)) fonts.add(x);
    else if (isResponsiveValue(x)) Object.values(x).forEach(add);
  };
  add(settings.bodyFont ?? "Inter");
  add(settings.headingFont ?? "Inter");
  for (const doc of docs) {
    for (const w of allWidgets(doc)) {
      for (const [k, x] of Object.entries(w.settings)) if (k.endsWith("Font")) add(x);
    }
  }
  return [...fonts];
}

export function googleFontsHref(fonts: string[]): string | null {
  if (!fonts.length) return null;
  const families = fonts.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@300;400;500;600;700;800`);
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}
