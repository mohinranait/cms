"use server";

import { db } from "@/prisma/db";
import { getThemeSchema } from "@/themes";
import { requireStore } from "@/features/stores/server/queries";
import { invalidateStore } from "@/features/storefront/server/cache";
import { normalizeDocument } from "../document";
import type { ThemeDocument } from "../types";
import { getThemeConfig, requireThemeConfig } from "./queries";
import { defaultDocument } from "../document";
import { themeSchemas } from "@/themes";
import { clearHostThemeCache } from "@/features/storefront/server/host-theme";

export type ThemeActionResult = { ok: true; document: ThemeDocument } | { ok: false; error: string };

/** Saves the editor's draft. Visitors keep seeing the published version. */
export async function saveThemeDraftAction(
  slug: string,
  input: unknown,
): Promise<ThemeActionResult> {
  const { store } = await requireStore(slug);
  const row = await requireThemeConfig(store.id);
  const document = normalizeDocument(getThemeSchema(row.themeKey), input);

  await db.orm.public.ThemeConfig.where({ tenantId: store.id }).update({ draft: document });
  // The preview reads the draft through the store cache.
  invalidateStore(store.id);
  return { ok: true, document };
}

/** Makes the draft live. */
export async function publishThemeAction(slug: string): Promise<ThemeActionResult> {
  const { store } = await requireStore(slug);
  const row = await requireThemeConfig(store.id);
  const document = normalizeDocument(getThemeSchema(row.themeKey), row.draft);

  await db.orm.public.ThemeConfig.where({ tenantId: store.id }).update({
    published: document,
    publishedAt: new Date(),
  });
  invalidateStore(store.id);
  return { ok: true, document };
}

/** Throws away unpublished changes. */
export async function discardThemeDraftAction(slug: string): Promise<ThemeActionResult> {
  const { store } = await requireStore(slug);
  const row = await requireThemeConfig(store.id);
  const document = normalizeDocument(getThemeSchema(row.themeKey), row.published);

  await db.orm.public.ThemeConfig.where({ tenantId: store.id }).update({ draft: document });
  invalidateStore(store.id);
  return { ok: true, document };
}

/**
 * Chooses the store's theme. The new theme starts from its defaults and goes
 * live right away; customizations of the previous theme are replaced.
 */
export async function selectThemeAction(slug: string, themeKey: string): Promise<ThemeActionResult> {
  const { store } = await requireStore(slug);
  const schema = themeSchemas[themeKey];
  if (!schema) return { ok: false, error: "Unknown theme" };

  const document = defaultDocument(schema);
  const existing = await getThemeConfig(store.id);
  if (existing) {
    await db.orm.public.ThemeConfig.where({ tenantId: store.id }).update({
      themeKey,
      draft: document,
      published: document,
      publishedAt: new Date(),
    });
  } else {
    await db.orm.public.ThemeConfig.create({
      tenantId: store.id,
      themeKey,
      draft: document,
      published: document,
      publishedAt: new Date(),
    });
  }
  invalidateStore(store.id);
  clearHostThemeCache();
  return { ok: true, document };
}
