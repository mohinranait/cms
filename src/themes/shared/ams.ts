import "server-only";
import { getLocale } from "next-intl/server";
import { getStorefront } from "./store-config";
import { tenantTag } from "@/features/storefront/server/cache";

/**
 * GET an AMS endpoint for the current store, for shared (theme-independent)
 * sections. Cached like the themes' fetchData; returns null on failure.
 */
export async function amsGet<T = unknown>(api: string, revalidate = 600): Promise<T | null> {
  const store = await getStorefront();
  if (!store.ams.baseUrl || !store.ams.publicKey) return null;
  try {
    const res = await fetch(`${store.ams.baseUrl}/${api}`, {
      headers: { AmsPublickey: store.ams.publicKey, lang: await getLocale() },
      next: { revalidate, tags: [tenantTag(store.tenantId)] },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** AMS lists come as `{ data: [...] }` or paginated `{ data: { data: [...] } }`. */
export function listOf<T>(json: unknown): T[] {
  const data = (json as { data?: unknown } | null)?.data;
  if (Array.isArray(data)) return data as T[];
  const inner = (data as { data?: unknown } | null)?.data;
  return Array.isArray(inner) ? (inner as T[]) : [];
}
