import "server-only";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/prisma/db";
import { getStorefront } from "@/features/storefront/server/context";
import { tenantTag } from "@/features/storefront/server/cache";
import { cleanSiteDoc } from "@/features/builder/server/queries";
import { normalizeMenuItems, type MenuItem } from "@/features/menus/types";
import { normalizeSlides } from "@/features/sliders/slides";
import type { Slide } from "@/features/sliders/types";
import { cleanDoc } from "../document";
import { siteValues, type SiteValues } from "../site-settings";
import { defaultSiteDoc, getBuilderTheme, pageTemplate, type BuilderTheme } from "../themes";
import type { PageDoc, PageKind, SiteDoc } from "../types";
import type { StorefrontContext } from "@/features/storefront/types";

const TTL = 300;

export type BuilderSite = {
  store: StorefrontContext;
  theme: BuilderTheme;
  site: SiteDoc;
  values: SiteValues;
  /** Draft content (owner preview) */
  preview: boolean;
  /** Inside the page builder */
  edit: boolean;
};

type PageData = { id: string; kind: PageKind; title: string; slug: string; seoTitle: string; seoDescription: string; seoImage: string; doc: PageDoc } | null;

function siteRow(tenantId: string, themeKey: string, draft: boolean) {
  const load = async () => {
    const row = await db.orm.public.StoreTheme.where({ tenantId, themeKey }).first();
    return row ? (draft ? row.draft : row.published) : null;
  };
  return draft ? load() : unstable_cache(load, ["builder-site", tenantId, themeKey], { tags: [tenantTag(tenantId)], revalidate: TTL })();
}

/** The store, its builder theme and site document (header, footer, settings). */
export const getBuilderSite = cache(async (): Promise<BuilderSite> => {
  const store = await getStorefront();
  const theme = getBuilderTheme(store.themeKey);
  if (!theme) notFound();
  // Previewing a theme from the gallery shows that theme's defaults.
  const raw = store.themePreview ? null : await siteRow(store.tenantId, theme.key, store.preview);
  const site = raw ? cleanSiteDoc(raw) : defaultSiteDoc(theme);
  return { store, theme, site, values: siteValues(site.settings), preview: store.preview, edit: store.builderEdit };
});

function pageRow(tenantId: string, where: { kind: string } | { slug: string }, draft: boolean) {
  const load = async () => {
    const rows = await db.orm.public.Page.where({ tenantId, ...where }).all();
    const p = rows[0];
    if (!p || (!draft && !p.publishedAt)) return null;
    return {
      id: p.id,
      kind: p.kind,
      title: p.title,
      slug: p.slug,
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      seoImage: p.seoImage,
      doc: (draft ? p.draft : p.published) as unknown,
    };
  };
  const key = "kind" in where ? `kind:${where.kind}` : `slug:${where.slug}`;
  return draft ? load() : unstable_cache(load, ["builder-page", tenantId, key], { tags: [tenantTag(tenantId)], revalidate: TTL })();
}

/** A built-in page; falls back to the theme's template when the store has none yet. */
export const getSystemPage = cache(async (kind: Exclude<PageKind, "custom">): Promise<NonNullable<PageData>> => {
  const { store, theme } = await getBuilderSite();
  const row = await pageRow(store.tenantId, { kind }, store.preview);
  if (!row) {
    return { id: "", kind, title: "", slug: "", seoTitle: "", seoDescription: "", seoImage: "", doc: pageTemplate(theme, kind) };
  }
  return { ...row, kind, doc: cleanDoc(row.doc) };
});

/** An owner's page by URL slug, or null (unpublished pages are visible only in preview). */
export const getCustomPage = cache(async (slug: string): Promise<PageData> => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  const { store } = await getBuilderSite();
  const row = await pageRow(store.tenantId, { slug }, store.preview);
  if (!row || row.kind !== "custom") return null;
  return { ...row, kind: "custom", doc: cleanDoc(row.doc) };
});

/** A menu by id or handle. */
export const getMenu = cache(async (ref: string): Promise<MenuItem[]> => {
  if (!ref || !/^[A-Za-z0-9_-]{1,64}$/.test(ref)) return [];
  const { store } = await getBuilderSite();
  const tenantId = store.tenantId;
  const items = await unstable_cache(
    async () => {
      const byId = /^[0-9a-f-]{36}$/.test(ref) ? await db.orm.public.Menu.where({ id: ref, tenantId }).first() : null;
      const menu = byId ?? (await db.orm.public.Menu.where({ handle: ref, tenantId }).first());
      return menu ? normalizeMenuItems(menu.items) : [];
    },
    ["builder-menu", tenantId, ref],
    { tags: [tenantTag(tenantId)], revalidate: TTL },
  )();
  return items;
});

export const getSlider = cache(async (id: string): Promise<Slide[] | null> => {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const { store } = await getBuilderSite();
  const tenantId = store.tenantId;
  return unstable_cache(
    async () => {
      const row = await db.orm.public.Slider.where({ id, tenantId }).first();
      return row ? normalizeSlides(row.slides) : null;
    },
    ["builder-slider", tenantId, id],
    { tags: [tenantTag(tenantId)], revalidate: TTL },
  )();
});
