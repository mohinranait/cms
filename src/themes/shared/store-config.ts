import "server-only";
import { getStorefront } from "@/features/storefront/server/context";
import { tenantTag } from "@/features/storefront/server/cache";

/**
 * Server-side access to the current store for theme code. Replaces the
 * env variables the original template read (API_BASE_URL, AMS_*_KEY,
 * NEXT_PUBLIC_BASE_URL, NEXT_PUBLIC_* flags).
 */
export { getStorefront };

/** Cache tag for fetches of the current store's AMS data. */
export async function storeFetchTag() {
  return tenantTag((await getStorefront()).tenantId);
}

/** A theme setting of the current store. */
export async function themeSetting<T extends string | number | boolean>(key: string, fallback: T): Promise<T> {
  const value = (await getStorefront()).theme.settings[key];
  return (value ?? fallback) as T;
}
