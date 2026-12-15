import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireStore } from "@/features/stores/server/queries";
import { getThemeConfig } from "@/features/theme/server/queries";
import { createPreviewToken } from "@/features/theme/server/preview-token";
import { storeSubdomain, storeUrl } from "@/features/storefront/hosts";
import { getBuilderTheme } from "@/builder/themes";
import { ensureBuilderSetup, getPage, getSiteDraft, listPages } from "@/features/builder/server/queries";
import { loadBuilderReferences } from "@/features/builder/server/references";
import { BuilderEditor } from "@/features/builder/components/builder-editor";

export const metadata: Metadata = { title: "Page builder" };

/** Full-screen page builder for stores on a builder theme. */
export default async function BuilderPage({ params, searchParams }: PageProps<"/admin/[store]/builder">) {
  const [{ store: slug }, sp] = await Promise.all([params, searchParams]);
  const { store } = await requireStore(slug);
  const config = await getThemeConfig(store.id);
  const theme = getBuilderTheme(config?.themeKey);
  if (!theme) redirect(`/admin/${store.slug}/theme`);

  await ensureBuilderSetup(store.id, theme);
  const [pages, site] = await Promise.all([listPages(store.id), getSiteDraft(store.id, theme.key)]);
  const wanted = typeof sp.page === "string" ? sp.page : null;
  const initial = (wanted && (await getPage(store.id, wanted))) || (await getPage(store.id, pages.find((p) => p.kind === "home")?.id ?? pages[0].id));
  if (!initial || !site) redirect(`/admin/${store.slug}/theme`);
  const references = await loadBuilderReferences(store.id, pages);

  return (
    <BuilderEditor
      slug={store.slug}
      storeName={store.name}
      storeUrl={storeUrl(storeSubdomain(store.slug))}
      previewToken={createPreviewToken(store.id)}
      theme={{ key: theme.key, name: theme.name, headers: theme.headers.map((h) => ({ key: h.key, name: h.name })), footers: theme.footers.map((f) => ({ key: f.key, name: f.name })) }}
      pages={pages}
      initialPage={initial}
      site={site.draft}
      references={references}
    />
  );
}
