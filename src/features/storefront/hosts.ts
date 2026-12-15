/**
 * Hostname rules shared by src/proxy.ts and the server. Keep this file free
 * of server-only imports: the proxy imports it.
 *
 * ROOT_DOMAIN is the CMS's own host (e.g. "akaarstore.xyz", or
 * "localhost:3000" in development). The admin panel lives there, and every
 * store gets a free subdomain `<slug>.<ROOT_DOMAIN>`. Any other host is a
 * custom domain looked up in the `domains` table.
 */

export function rootDomain(): string {
  return (process.env.ROOT_DOMAIN || "localhost:3000").toLowerCase();
}

/** Lower-case host without a trailing dot. */
export function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/\.$/, "");
}

export function isAdminHost(host: string): boolean {
  const h = normalizeHost(host);
  const root = rootDomain();
  return h === root || h === `www.${root}` || h === `admin.${root}`;
}

/** The store slug when `host` is a free subdomain, else null. */
export function subdomainSlug(host: string): string | null {
  const h = normalizeHost(host);
  const suffix = `.${rootDomain()}`;
  if (!h.endsWith(suffix)) return null;
  const label = h.slice(0, -suffix.length);
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(label) ? label : null;
}

/** The free subdomain host of a store. */
export function storeSubdomain(slug: string): string {
  return `${slug}.${rootDomain()}`;
}

/** Protocol to use in links to a host. */
export function protocolFor(host: string): "http" | "https" {
  const name = normalizeHost(host).split(":")[0];
  return name === "localhost" || name.endsWith(".localhost") ? "http" : "https";
}

export function storeUrl(host: string): string {
  return `${protocolFor(host)}://${normalizeHost(host)}`;
}

/** Absolute URL on the admin host, e.g. for links in emails. */
export function adminUrl(path = "/"): string {
  return `${storeUrl(rootDomain())}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Request header the proxy uses to pass the store host to pages. */
export const STORE_HOST_HEADER = "x-akaar-store-host";
/** Request header carrying a preview token (theme editor). */
export const PREVIEW_HEADER = "x-akaar-preview";
/** Query parameter the theme editor adds to the preview URL. */
export const PREVIEW_PARAM = "__preview";
