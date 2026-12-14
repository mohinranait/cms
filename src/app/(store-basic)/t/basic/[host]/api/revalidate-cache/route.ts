import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { getStorefront } from "@/themes/shared/store-config";
import { invalidateStore } from "@/features/storefront/server/cache";

function sameSecret(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * Called by AMS (with the store's private key) after products, settings or
 * other data change. Clears this store's cached AMS data.
 * Query: ?path=/products&type=page|layout&tag=...
 */
export async function GET(request: Request) {
  const store = await getStorefront();
  const apiKey = request.headers.get("AmsPrivateKey") ?? "";
  if (!store.ams.privateKey || !sameSecret(apiKey, store.ams.privateKey)) {
    return NextResponse.json(
      { revalidated: false, message: "Unauthorized access", now: Date.now() },
      { status: 403 },
    );
  }

  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path");
  const type = searchParams.get("type") === "layout" ? "layout" : "page";
  const tag = searchParams.get("tag");

  // Every AMS fetch of this store is tagged with the store's tag.
  invalidateStore(store.tenantId);
  // Pages of this store live under /s/<host>.
  const prefix = `/t/${store.themeKey}/${encodeURIComponent(store.host)}`;
  if (path) revalidatePath(`${prefix}${path.startsWith("/") ? path : `/${path}`}`, type);
  else revalidatePath(prefix, "layout");
  if (tag) revalidateTag(`${store.tenantId}:${tag}`, { expire: 0 });

  return NextResponse.json({ revalidated: true, now: Date.now() });
}
