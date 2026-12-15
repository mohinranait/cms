"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/prisma/db";
import { type FormState, formValues, zodFormError } from "@/lib/form-state";
import { requireStore } from "@/features/stores/server/queries";
import { invalidateStore } from "@/features/storefront/server/cache";
import { normalizeMenuItems, type MenuItem } from "../types";

const handleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "At least 2 characters")
  .max(40)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

const createMenuSchema = z.object({ name: z.string().trim().min(1, "Enter a name").max(80), handle: handleSchema });

export async function createMenuAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState & { menuId?: string }> {
  const { store } = await requireStore(slug);
  const parsed = createMenuSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData);
  if (await db.orm.public.Menu.where({ tenantId: store.id, handle: parsed.data.handle }).first()) {
    return { fieldErrors: { handle: ["A menu with this handle exists"] }, values: formValues(formData) };
  }
  const menu = await db.orm.public.Menu.create({ tenantId: store.id, ...parsed.data, items: [] });
  refresh();
  return { success: "Menu created", menuId: menu.id };
}

export type MenuSaveResult = { ok: boolean; items?: MenuItem[]; error?: string };

export async function saveMenuAction(slug: string, menuId: string, name: string, items: MenuItem[]): Promise<MenuSaveResult> {
  const { store } = await requireStore(slug);
  const menu = await db.orm.public.Menu.where({ id: menuId, tenantId: store.id }).first();
  if (!menu) return { ok: false, error: "Menu not found" };
  const cleanName = name.trim().slice(0, 80);
  if (!cleanName) return { ok: false, error: "Enter a menu name" };
  const clean = normalizeMenuItems(items);
  await db.orm.public.Menu.where({ id: menu.id }).update({ name: cleanName, items: clean });
  invalidateStore(store.id);
  refresh();
  return { ok: true, items: clean };
}

export async function deleteMenuAction(slug: string, menuId: string): Promise<{ ok: boolean; error?: string }> {
  const { store } = await requireStore(slug);
  const menu = await db.orm.public.Menu.where({ id: menuId, tenantId: store.id }).first();
  if (!menu) return { ok: false, error: "Menu not found" };
  await db.orm.public.Menu.where({ id: menu.id }).delete();
  invalidateStore(store.id);
  refresh();
  return { ok: true };
}
