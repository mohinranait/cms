import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireStore } from "@/features/stores/server/queries";
import { getStoreTheme } from "@/features/theme/server/queries";
import { createPreviewToken } from "@/features/theme/server/preview-token";
import { ThemeEditor } from "@/features/theme/components/theme-editor";
import { PREVIEW_PARAM, storeSubdomain, storeUrl } from "@/features/storefront/hosts";
import { getThemeSchema } from "@/themes";
import { loadReferenceOptions } from "@/features/theme/server/references";

export const metadata: Metadata = { title: "Edit theme" };

/** Full-screen theme editor (outside the sidebar layout). */
export default async function ThemeEditorPage({ params }: PageProps<"/admin/[store]/editor">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const theme = await getStoreTheme(store.id);
  if (!theme) redirect(`/admin/${store.slug}/theme`);
  const references = await loadReferenceOptions(store.id);
  const url = storeUrl(storeSubdomain(store.slug));
  // The token names the theme, so the preview uses the right theme's pages
  // right after a switch (the proxy's host → theme cache may lag a few seconds).
  const previewUrl = `${url}/?${PREVIEW_PARAM}=${encodeURIComponent(createPreviewToken(store.id, theme.themeKey))}`;

  return (
    <ThemeEditor
      slug={store.slug}
      storeName={store.name}
      schema={getThemeSchema(theme.themeKey)}
      initialDraft={theme.draft}
      initialHasChanges={theme.hasUnpublishedChanges}
      previewUrl={previewUrl}
      storeUrl={url}
      references={references}
    />
  );
}
