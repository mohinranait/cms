import { getStorefront } from "@/features/storefront/server/context";

export async function GET() {
  const store = await getStorefront();
  const body = `User-agent: *\nAllow: /\nDisallow: /cart\nDisallow: /checkout\nDisallow: /account\nDisallow: /order-success\n\nSitemap: ${store.siteUrl}/sitemap.xml\n`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
