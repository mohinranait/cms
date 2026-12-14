"use server";

import { db } from "@/prisma/db";
import { requireStore } from "@/features/stores/server/queries";
import { rootDomain, storeUrl } from "@/features/storefront/hosts";

const MAX_BYTES = 3 * 1024 * 1024;
// No SVG: it can carry scripts.
const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"]);

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

/** Stores an image for the store and returns its public URL. */
export async function uploadMediaAction(slug: string, formData: FormData): Promise<UploadResult> {
  const { store } = await requireStore(slug);
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose an image" };
  if (!ALLOWED.has(file.type)) return { ok: false, error: "Use a PNG, JPG, WebP, GIF or AVIF image" };
  if (file.size > MAX_BYTES) return { ok: false, error: "Images must be 3 MB or smaller" };

  const media = await db.orm.public.Media.create({
    tenantId: store.id,
    filename: file.name.slice(0, 200) || "image",
    mimeType: file.type,
    size: file.size,
    data: new Uint8Array(await file.arrayBuffer()),
  });

  // Served from the admin host, so the same URL works on every store domain.
  return { ok: true, url: `${storeUrl(rootDomain())}/media/${media.id}` };
}
