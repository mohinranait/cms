import { db } from "@/prisma/db";
import { getStorefront } from "@/features/storefront/server/context";
import { categories, productListing } from "@/builder/server/ams";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Published pages, categories and (up to 500) products of the store. */
export async function GET() {
  const store = await getStorefront();
  const base = store.siteUrl;
  const pages = await db.orm.public.Page.where({ tenantId: store.tenantId }).all();
  const urls = new Set<string>(["/", "/shop", "/contact"]);
  for (const p of pages) if (p.kind === "custom" && p.publishedAt) urls.add(`/pages/${p.slug}`);
  const [cats, ...lists] = await Promise.all([categories("all"), ...[1, 2, 3, 4, 5].map((page) => productListing({ page, perPage: 100 }))]);
  for (const c of cats) urls.add(`/category/${c.slug}`);
  for (const l of lists) for (const p of l.products) if (p.slug) urls.add(`/products/${p.slug}`);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls].map((u) => `  <url><loc>${esc(base + u)}</loc></url>`).join("\n")}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
