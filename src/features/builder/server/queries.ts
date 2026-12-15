import "server-only";
import { db, getDb } from "@/prisma/db";
import { cleanDoc, emptyDoc } from "@/builder/document";
import { defaultSiteDoc, getBuilderTheme, pageTemplate, type BuilderTheme } from "@/builder/themes";
import { cleanSettings } from "@/builder/document";
import { SITE_FIELDS } from "@/builder/site-settings";
import { SYSTEM_PAGES, type PageDoc, type PageKind, type SiteDoc } from "@/builder/types";
import { normalizeMenuItems, type MenuItem } from "@/features/menus/types";

export type PageSummary = {
  id: string;
  kind: PageKind;
  title: string;
  slug: string;
  /** Storefront path, e.g. "/", "/shop", "/pages/about" */
  path: string;
  published: boolean;
  hasChanges: boolean;
  updatedAt: Date;
};

export type PageRecord = PageSummary & {
  seoTitle: string;
  seoDescription: string;
  seoImage: string;
  draft: PageDoc;
};

const KINDS = new Set<string>(Object.keys(SYSTEM_PAGES).concat("custom"));
const kindOf = (k: string): PageKind => (KINDS.has(k) ? (k as PageKind) : "custom");

/** Storefront URL of a page (product and category pages show a sample item in the editor). */
export function pagePath(kind: PageKind, slug: string): string {
  if (kind === "custom") return `/pages/${slug}`;
  if (kind === "product") return "/products/__sample";
  if (kind === "category") return "/category/__sample";
  return SYSTEM_PAGES[kind].path;
}

export function cleanSiteDoc(input: unknown): SiteDoc {
  const o = (input && typeof input === "object" ? input : {}) as { settings?: unknown; header?: unknown; footer?: unknown };
  return {
    settings: cleanSettings(o.settings, SITE_FIELDS),
    header: o.header ? cleanDoc(o.header) : emptyDoc(),
    footer: o.footer ? cleanDoc(o.footer) : emptyDoc(),
  };
}

type PageRow = {
  id: string;
  kind: string;
  title: string;
  slug: string;
  seoTitle: string;
  seoDescription: string;
  seoImage: string;
  draft: unknown;
  published: unknown;
  publishedAt: Date | null;
  updatedAt: Date;
};

function toSummary(p: PageRow): PageSummary {
  const kind = kindOf(p.kind);
  return {
    id: p.id,
    kind,
    title: p.title,
    slug: p.slug,
    path: pagePath(kind, p.slug),
    published: !!p.publishedAt,
    hasChanges: JSON.stringify(p.draft) !== JSON.stringify(p.published) || !p.publishedAt,
    updatedAt: p.updatedAt,
  };
}

const SYSTEM_ORDER = Object.keys(SYSTEM_PAGES);

export async function listPages(tenantId: string): Promise<PageSummary[]> {
  const reader = await getDb();
  const rows = await reader.orm.public.Page.where({ tenantId }).all();
  return rows
    .map(toSummary)
    .sort((a, b) => {
      const ia = SYSTEM_ORDER.indexOf(a.kind);
      const ib = SYSTEM_ORDER.indexOf(b.kind);
      if (ia !== ib) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      return a.title.localeCompare(b.title);
    });
}

export async function getPage(tenantId: string, id: string): Promise<PageRecord | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const reader = await getDb();
  const p = await reader.orm.public.Page.where({ id, tenantId }).first();
  if (!p) return null;
  return {
    ...toSummary(p),
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    seoImage: p.seoImage,
    draft: cleanDoc(p.draft),
  };
}

export async function getSiteDraft(tenantId: string, themeKey: string): Promise<{ draft: SiteDoc; hasChanges: boolean } | null> {
  const reader = await getDb();
  const row = await reader.orm.public.StoreTheme.where({ tenantId, themeKey }).first();
  if (!row) return null;
  return { draft: cleanSiteDoc(row.draft), hasChanges: JSON.stringify(row.draft) !== JSON.stringify(row.published) };
}

export async function listMenus(tenantId: string) {
  const reader = await getDb();
  const rows = await reader.orm.public.Menu.where({ tenantId }).all();
  return rows
    .map((m) => ({ id: m.id, handle: m.handle, name: m.name, items: normalizeMenuItems(m.items), updatedAt: m.updatedAt }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

const DEFAULT_MENUS: { handle: string; name: string; items: Omit<MenuItem, "id" | "children" | "newTab">[] }[] = [
  {
    handle: "main",
    name: "Main menu",
    items: [
      { label: "Home", url: "/" },
      { label: "Shop", url: "/shop" },
      { label: "New arrivals", url: "/shop?sort=new" },
      { label: "Contact", url: "/contact" },
    ],
  },
  {
    handle: "footer",
    name: "Footer menu",
    items: [
      { label: "Shop", url: "/shop" },
      { label: "Best sellers", url: "/shop?sort=best_selling" },
      { label: "About us", url: "/pages/about" },
    ],
  },
  {
    handle: "help",
    name: "Help menu",
    items: [
      { label: "Contact us", url: "/contact" },
      { label: "My account", url: "/account" },
      { label: "Cart", url: "/cart" },
    ],
  },
];

/**
 * Makes sure a store has everything the builder needs for a theme: the
 * theme's site document, every built-in page, an About page and the
 * default menus. Existing pages and menus are never touched, so switching
 * themes keeps the owner's content.
 */
export async function ensureBuilderSetup(tenantId: string, theme: BuilderTheme) {
  const now = new Date();
  const site = await db.orm.public.StoreTheme.where({ tenantId, themeKey: theme.key }).first();
  if (!site) {
    const doc = defaultSiteDoc(theme);
    await db.orm.public.StoreTheme.create({ tenantId, themeKey: theme.key, draft: doc, published: doc, publishedAt: now });
  }

  const pages = await db.orm.public.Page.where({ tenantId }).all();
  const have = new Set(pages.map((p) => p.kind));
  const slugs = new Set(pages.map((p) => p.slug));
  for (const [kind, meta] of Object.entries(SYSTEM_PAGES) as [Exclude<PageKind, "custom">, (typeof SYSTEM_PAGES)["home"]][]) {
    if (have.has(kind) || slugs.has(meta.slug)) continue;
    const doc = pageTemplate(theme, kind);
    await db.orm.public.Page.create({ tenantId, kind, title: meta.title, slug: meta.slug, draft: doc, published: doc, publishedAt: now });
  }
  if (!pages.some((p) => p.kind === "custom") && !slugs.has("about")) {
    const doc = pageTemplate(theme, "custom");
    await db.orm.public.Page.create({ tenantId, kind: "custom", title: "About us", slug: "about", draft: doc, published: doc, publishedAt: now });
  }

  const menus = await db.orm.public.Menu.where({ tenantId }).all();
  for (const m of DEFAULT_MENUS) {
    if (menus.some((x) => x.handle === m.handle)) continue;
    const items = normalizeMenuItems(m.items.map((i) => ({ ...i, children: [] as MenuItem[] })));
    await db.orm.public.Menu.create({ tenantId, handle: m.handle, name: m.name, items });
  }
}

export function builderThemeOf(themeKey: string | null | undefined) {
  return getBuilderTheme(themeKey);
}
