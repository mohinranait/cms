import "server-only";
import { db } from "@/prisma/db";
import { getThemeSchema } from "@/themes";
import { normalizeDocument } from "../document";
import type { ThemeDocument } from "../types";

export interface StoreTheme {
  themeKey: string;
  draft: ThemeDocument;
  published: ThemeDocument;
  publishedAt: Date | null;
  /** When the theme was chosen */
  createdAt: Date;
  /** True when the draft differs from what visitors see */
  hasUnpublishedChanges: boolean;
}

/** The store's theme row, or null if the owner hasn't chosen a theme yet. */
export async function getThemeConfig(tenantId: string) {
  return db.orm.public.ThemeConfig.where({ tenantId }).first();
}

/** Like getThemeConfig, but throws when no theme is chosen. */
export async function requireThemeConfig(tenantId: string) {
  const row = await getThemeConfig(tenantId);
  if (!row) throw new Error("Choose a theme first");
  return row;
}

export async function getStoreTheme(tenantId: string): Promise<StoreTheme | null> {
  const row = await getThemeConfig(tenantId);
  if (!row) return null;
  const schema = getThemeSchema(row.themeKey);
  const draft = normalizeDocument(schema, row.draft);
  const published = normalizeDocument(schema, row.published);
  return {
    themeKey: schema.key,
    draft,
    published,
    publishedAt: row.publishedAt,
    createdAt: row.createdAt,
    hasUnpublishedChanges: JSON.stringify(draft) !== JSON.stringify(published),
  };
}
