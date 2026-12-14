import "server-only";
import { db } from "@/prisma/db";
import { normalizeSlides } from "../slides";
import type { SliderDetails, SliderSummary } from "../types";

export async function listSliders(tenantId: string): Promise<SliderSummary[]> {
  const rows = await db.orm.public.Slider.where({ tenantId }).all();
  return rows
    .map((r) => ({
      id: r.id,
      name: r.name,
      slideCount: normalizeSlides(r.slides).length,
      updatedAt: r.updatedAt,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** A slider of this store, or null. */
export async function getSlider(tenantId: string, id: string): Promise<SliderDetails | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const row = await db.orm.public.Slider.where({ id, tenantId }).first();
  return row && { id: row.id, name: row.name, slides: normalizeSlides(row.slides) };
}
