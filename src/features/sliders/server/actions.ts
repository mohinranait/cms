"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/prisma/db";
import { type FormState, zodFormError } from "@/lib/form-state";
import { requireStore } from "@/features/stores/server/queries";
import { invalidateStore } from "@/features/storefront/server/cache";
import { emptySlide, normalizeSlides } from "../slides";

const nameSchema = z.object({ name: z.string().trim().min(1, "Enter a name").max(80) });

export async function createSliderAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { store } = await requireStore(slug);
  const parsed = nameSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData);

  const slider = await db.orm.public.Slider.create({
    tenantId: store.id,
    name: parsed.data.name,
    slides: [emptySlide()],
  });
  redirect(`/admin/${store.slug}/sliders/${slider.id}`);
}

export type SliderActionResult = { ok: true } | { ok: false; error: string };

/** Saves a slider's name and slides. */
export async function saveSliderAction(slug: string, id: string, input: unknown): Promise<SliderActionResult> {
  const { store } = await requireStore(slug);
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const name = nameSchema.safeParse({ name: raw.name });
  if (!name.success) return { ok: false, error: "Enter a name" };

  const existing = await db.orm.public.Slider.where({ id, tenantId: store.id }).first();
  if (!existing) return { ok: false, error: "Slider not found" };

  await db.orm.public.Slider.where({ id }).update({
    name: name.data.name,
    slides: normalizeSlides(raw.slides),
  });
  invalidateStore(store.id);
  refresh();
  return { ok: true };
}

export async function deleteSliderAction(slug: string, id: string): Promise<SliderActionResult> {
  const { store } = await requireStore(slug);
  const existing = await db.orm.public.Slider.where({ id, tenantId: store.id }).first();
  if (!existing) return { ok: false, error: "Slider not found" };
  await db.orm.public.Slider.where({ id }).delete();
  invalidateStore(store.id);
  redirect(`/admin/${store.slug}/sliders`);
}
