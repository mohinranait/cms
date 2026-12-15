"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/prisma/db";
import { cleanDoc, cleanSettings } from "@/builder/document";
import { SITE_FIELDS } from "@/builder/site-settings";
import { cloneDoc } from "@/builder/document";
import { getBuilderTheme, pageTemplate } from "@/builder/themes";
import type { PageDoc, PageKind, Settings } from "@/builder/types";
import { type FormState, formValues, zodFormError } from "@/lib/form-state";
import { requireStore } from "@/features/stores/server/queries";
import { invalidateStore } from "@/features/storefront/server/cache";
import { clearHostThemeCache } from "@/features/storefront/server/host-theme";
import { cleanSiteDoc, ensureBuilderSetup, getPage, type PageRecord } from "./queries";

/** Not a union: the root tsconfig is non-strict and can't narrow one. */
export type BuilderResult = { ok: boolean; error?: string };

async function activeTheme(tenantId: string) {
  const row = await db.orm.public.ThemeConfig.where({ tenantId }).first();
  return getBuilderTheme(row?.themeKey);
}

/** Switches the store to a builder theme. Pages, menus and sliders are kept. */
export async function selectBuilderThemeAction(slug: string, themeKey: string): Promise<BuilderResult> {
  const { store } = await requireStore(slug);
  const theme = getBuilderTheme(themeKey);
  if (!theme) return { ok: false, error: "Unknown theme" };

  await ensureBuilderSetup(store.id, theme);
  const existing = await db.orm.public.ThemeConfig.where({ tenantId: store.id }).first();
  if (existing) {
    await db.orm.public.ThemeConfig.where({ tenantId: store.id }).update({ themeKey });
  } else {
    await db.orm.public.ThemeConfig.create({ tenantId: store.id, themeKey, draft: {}, published: {}, publishedAt: new Date() });
  }
  invalidateStore(store.id);
  clearHostThemeCache();
  refresh();
  return { ok: true };
}

const scopeSchema = z.discriminatedUnion("scope", [
  z.object({ scope: z.literal("page"), pageId: z.uuid() }),
  z.object({ scope: z.literal("header") }),
  z.object({ scope: z.literal("footer") }),
]);

/** Saves the editor's draft of a page, the header or the footer. */
export async function saveDocDraftAction(
  slug: string,
  target: { scope: "page"; pageId: string } | { scope: "header" | "footer" },
  doc: PageDoc,
): Promise<BuilderResult> {
  const { store } = await requireStore(slug);
  const t = scopeSchema.safeParse(target);
  if (!t.success) return { ok: false, error: "Invalid target" };
  const clean = cleanDoc(doc);
  if (JSON.stringify(clean).length > 400_000) return { ok: false, error: "This page is too large. Split it into smaller pages." };

  if (t.data.scope === "page") {
    const updated = await db.orm.public.Page.where({ id: t.data.pageId, tenantId: store.id }).update({ draft: clean });
    return updated ? { ok: true } : { ok: false, error: "Page not found" };
  }

  const theme = await activeTheme(store.id);
  if (!theme) return { ok: false, error: "Choose a builder theme first" };
  const row = await db.orm.public.StoreTheme.where({ tenantId: store.id, themeKey: theme.key }).first();
  if (!row) return { ok: false, error: "Theme not set up" };
  const site = cleanSiteDoc(row.draft);
  await db.orm.public.StoreTheme.where({ id: row.id }).update({ draft: { ...site, [t.data.scope]: clean } });
  return { ok: true };
}

/** Saves the draft of the global theme settings. */
export async function saveSiteSettingsAction(slug: string, settings: Settings): Promise<BuilderResult> {
  const { store } = await requireStore(slug);
  const theme = await activeTheme(store.id);
  if (!theme) return { ok: false, error: "Choose a builder theme first" };
  const row = await db.orm.public.StoreTheme.where({ tenantId: store.id, themeKey: theme.key }).first();
  if (!row) return { ok: false, error: "Theme not set up" };
  const site = cleanSiteDoc(row.draft);
  await db.orm.public.StoreTheme.where({ id: row.id }).update({ draft: { ...site, settings: cleanSettings(settings, SITE_FIELDS) } });
  return { ok: true };
}

/** Replaces the draft header or footer with one of the theme's templates. */
export async function applyLayoutTemplateAction(slug: string, part: "header" | "footer", key: string): Promise<{ ok: boolean; doc?: PageDoc; error?: string }> {
  const { store } = await requireStore(slug);
  const theme = await activeTheme(store.id);
  const template = theme && (part === "header" ? theme.headers : theme.footers).find((t) => t.key === key);
  if (!theme || !template) return { ok: false, error: "Template not found" };
  const doc = cloneDoc(template.doc);
  const ok = await saveDocDraftAction(slug, { scope: part }, doc);
  return ok.ok ? { ok: true, doc } : ok;
}

/** Replaces a page's draft with the theme's starting layout for it. */
export async function resetPageAction(slug: string, pageId: string): Promise<{ ok: boolean; doc?: PageDoc; error?: string }> {
  const { store } = await requireStore(slug);
  const theme = await activeTheme(store.id);
  const page = await db.orm.public.Page.where({ id: pageId, tenantId: store.id }).first();
  if (!theme || !page) return { ok: false, error: "Page not found" };
  const doc = pageTemplate(theme, page.kind as PageKind);
  await db.orm.public.Page.where({ id: page.id }).update({ draft: doc });
  return { ok: true, doc };
}

/** Makes every draft (pages, theme settings, header, footer) live. */
export async function publishAllAction(slug: string): Promise<BuilderResult> {
  const { store } = await requireStore(slug);
  const theme = await activeTheme(store.id);
  const now = new Date();
  const pages = await db.orm.public.Page.where({ tenantId: store.id }).all();
  for (const p of pages) {
    if (JSON.stringify(p.draft) !== JSON.stringify(p.published) || !p.publishedAt) {
      await db.orm.public.Page.where({ id: p.id }).update({ published: p.draft as never, publishedAt: now });
    }
  }
  if (theme) {
    const row = await db.orm.public.StoreTheme.where({ tenantId: store.id, themeKey: theme.key }).first();
    if (row) await db.orm.public.StoreTheme.where({ id: row.id }).update({ published: row.draft as never, publishedAt: now });
  }
  invalidateStore(store.id);
  refresh();
  return { ok: true };
}

/** Throws away every unpublished change. */
export async function discardAllAction(slug: string): Promise<BuilderResult> {
  const { store } = await requireStore(slug);
  const theme = await activeTheme(store.id);
  const pages = await db.orm.public.Page.where({ tenantId: store.id }).all();
  for (const p of pages) {
    if (JSON.stringify(p.draft) !== JSON.stringify(p.published)) {
      await db.orm.public.Page.where({ id: p.id }).update({ draft: p.published as never });
    }
  }
  if (theme) {
    const row = await db.orm.public.StoreTheme.where({ tenantId: store.id, themeKey: theme.key }).first();
    if (row) await db.orm.public.StoreTheme.where({ id: row.id }).update({ draft: row.published as never });
  }
  refresh();
  return { ok: true };
}

// ---- Pages ----------------------------------------------------------------------

const pageSlug = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter a URL")
  .max(60)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

const pageMetaSchema = z.object({
  title: z.string().trim().min(1, "Enter a title").max(120),
  /** Blank: made from the title */
  slug: z.union([z.literal(""), pageSlug]).optional(),
  seoTitle: z.string().trim().max(120).default(""),
  seoDescription: z.string().trim().max(300).default(""),
  seoImage: z.union([z.literal(""), z.url({ protocol: /^https?$/ })]).default(""),
});

const RESERVED_PAGE_SLUGS = new Set(["shop", "cart", "checkout", "account", "contact", "products", "category", "order-success", "api", "media"]);

export async function createPageAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState & { pageId?: string }> {
  const { store } = await requireStore(slug);
  const parsed = pageMetaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData);
  const { title, seoTitle, seoDescription, seoImage } = parsed.data;
  const urlSlug = parsed.data.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  if (!urlSlug || RESERVED_PAGE_SLUGS.has(urlSlug)) {
    return { fieldErrors: { slug: ["Choose another URL"] }, values: formValues(formData) };
  }
  if (await db.orm.public.Page.where({ tenantId: store.id, slug: urlSlug }).first()) {
    return { fieldErrors: { slug: ["A page with this URL already exists"] }, values: formValues(formData) };
  }
  const theme = await activeTheme(store.id);
  const doc: PageDoc = theme ? pageTemplate(theme, "custom") : { sections: [] };
  // Start from the template but with the page's own title.
  const first = doc.sections[0]?.rows[0]?.columns[0]?.widgets[0];
  if (first?.type === "heading") first.settings = { ...first.settings, text: title };
  const page = await db.orm.public.Page.create({
    tenantId: store.id,
    kind: "custom",
    title,
    slug: urlSlug,
    seoTitle,
    seoDescription,
    seoImage,
    draft: doc,
    published: { sections: [] },
  });
  refresh();
  return { success: "Page created", pageId: page.id };
}

export async function updatePageMetaAction(slug: string, pageId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { store } = await requireStore(slug);
  const page = await db.orm.public.Page.where({ id: pageId, tenantId: store.id }).first();
  if (!page) return { error: "Page not found" };
  const parsed = pageMetaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData);
  const { title, seoTitle, seoDescription, seoImage } = parsed.data;
  let urlSlug = page.slug;
  if (page.kind === "custom" && parsed.data.slug && parsed.data.slug !== page.slug) {
    urlSlug = parsed.data.slug;
    if (RESERVED_PAGE_SLUGS.has(urlSlug) || (await db.orm.public.Page.where({ tenantId: store.id, slug: urlSlug }).first())) {
      return { fieldErrors: { slug: ["This URL is taken"] }, values: formValues(formData) };
    }
  }
  await db.orm.public.Page.where({ id: page.id }).update({ title, slug: urlSlug, seoTitle, seoDescription, seoImage });
  invalidateStore(store.id);
  refresh();
  return { success: "Page saved", values: formValues(formData) };
}

export async function deletePageAction(slug: string, pageId: string): Promise<BuilderResult> {
  const { store } = await requireStore(slug);
  const page = await db.orm.public.Page.where({ id: pageId, tenantId: store.id }).first();
  if (!page) return { ok: false, error: "Page not found" };
  if (page.kind !== "custom") return { ok: false, error: "Built-in pages can't be deleted" };
  await db.orm.public.Page.where({ id: page.id }).delete();
  invalidateStore(store.id);
  refresh();
  return { ok: true };
}

/** Loads a page's draft for the editor. */
export async function loadPageDraftAction(slug: string, pageId: string): Promise<PageRecord | null> {
  const { store } = await requireStore(slug);
  return getPage(store.id, pageId);
}
