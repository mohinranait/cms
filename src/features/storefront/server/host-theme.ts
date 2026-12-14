import { db } from "@/prisma/db";
import { normalizeHost, subdomainSlug } from "../hosts";

/**
 * Which code theme serves a host, for src/proxy.ts (Node.js runtime).
 *   string → the store's theme key
 *   ""     → the store exists but has not chosen a theme yet
 *   null   → no store on this host
 * Results are kept in memory for a short time, so a theme switch shows up
 * within TTL_MS on every server process.
 */
const TTL_MS = 5_000;
const cache = new Map<string, { value: string | null; expires: number }>();

async function lookup(host: string): Promise<string | null> {
  const slug = subdomainSlug(host);
  let tenantId: string | null = null;
  if (slug) {
    tenantId = (await db.orm.public.Tenant.where({ slug }).first())?.id ?? null;
  } else {
    const d = await db.orm.public.Domain.where({ hostname: host.split(":")[0] }).first();
    tenantId = d?.verifiedAt ? d.tenantId : null;
  }
  if (!tenantId) return null;
  const theme = await db.orm.public.ThemeConfig.where({ tenantId }).first();
  return theme?.themeKey ?? "";
}

export async function themeKeyForHost(rawHost: string): Promise<string | null> {
  const host = normalizeHost(rawHost);
  const hit = cache.get(host);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await lookup(host);
  cache.set(host, { value, expires: Date.now() + TTL_MS });
  if (cache.size > 5000) cache.delete(cache.keys().next().value!);
  return value;
}

/** Forget cached lookups (this process only), e.g. after a theme switch. */
export function clearHostThemeCache() {
  cache.clear();
}
