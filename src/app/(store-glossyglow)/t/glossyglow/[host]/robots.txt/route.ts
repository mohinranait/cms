import { getStorefront } from "@/themes/shared/store-config";

export async function GET() {
  const store = await getStorefront();
  const content = `User-agent: *
Allow: /
Sitemap: ${store.siteUrl}/sitemap.xml
`;

  return new Response(content, {
    headers: { "Content-Type": "text/plain" },
  });
}
