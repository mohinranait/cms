import "server-only";
import { revalidateTag } from "next/cache";

/** Cache tag for everything cached about one store (settings, theme, AMS data). */
export function tenantTag(tenantId: string) {
  return `tenant:${tenantId}`;
}

/** Cache tag for the host → store lookup. */
export const HOSTS_TAG = "store-hosts";

/** Call after changing a store's settings or theme so visitors see it now. */
export function invalidateStore(tenantId: string) {
  revalidateTag(tenantTag(tenantId), { expire: 0 });
}

/** Call after adding or removing domains. */
export function invalidateHosts() {
  revalidateTag(HOSTS_TAG, { expire: 0 });
}
