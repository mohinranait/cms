import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, Paintbrush } from "lucide-react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireStore } from "@/features/stores/server/queries";
import { getThemeConfig } from "@/features/theme/server/queries";
import { createPreviewToken } from "@/features/theme/server/preview-token";
import { ThemeGallery, type GalleryTheme } from "@/features/theme/components/theme-gallery";
import { PREVIEW_PARAM, storeSubdomain, storeUrl } from "@/features/storefront/hosts";
import { BUILDER_THEMES, getBuilderTheme } from "@/builder/themes";
import { getThemeSchema, themeSchemas } from "@/themes";

export const metadata: Metadata = { title: "Theme" };

export default function ThemePage({ params }: PageProps<"/admin/[store]/theme">) {
  return (
    <>
      <AdminHeader title="Theme" />
      <div className="mx-auto w-full max-w-5xl space-y-8 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <Themes params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Themes({ params }: Pick<PageProps<"/admin/[store]/theme">, "params">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const config = await getThemeConfig(store.id);
  const currentKey = config?.themeKey ?? null;
  const url = storeUrl(storeSubdomain(store.slug));
  const preview = (key: string) => `${url}/?${PREVIEW_PARAM}=${encodeURIComponent(createPreviewToken(store.id, key))}`;

  const builderThemes: GalleryTheme[] = BUILDER_THEMES.map((t) => ({
    key: t.key,
    name: t.name,
    description: t.description,
    swatch: [t.swatch[0], t.swatch[1]],
    note: `${t.headers.length} headers · ${t.footers.length} footers · drag-and-drop page builder`,
    engine: "builder",
    previewUrl: preview(t.key),
  }));
  const legacyThemes: GalleryTheme[] = Object.values(themeSchemas).map((s) => ({
    key: s.key,
    name: s.name,
    description: s.description,
    swatch: s.swatch,
    note: "Code theme: only the home page is editable",
    engine: "legacy",
    previewUrl: preview(s.key),
  }));

  const builder = getBuilderTheme(currentKey);
  const currentName = builder?.name ?? (currentKey ? getThemeSchema(currentKey).name : null);

  return (
    <>
      {currentKey && (
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              {currentName}
              <Badge>Live</Badge>
              {!builder && <Badge variant="secondary">Code theme</Badge>}
            </CardTitle>
            <CardDescription>
              {builder
                ? "Design every page with sections, columns and widgets. Header, footer, colors and fonts are in the builder too."
                : "This older theme only lets you edit the home page. Switch to a builder theme to design every page."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href={builder ? `/admin/${store.slug}/builder` : `/admin/${store.slug}/editor`} />}>
              <Paintbrush />
              {builder ? "Open page builder" : "Customize"}
            </Button>
            <Button variant="outline" nativeButton={false} render={<a href={url} target="_blank" rel="noreferrer" />}>
              <ExternalLink />
              View store
            </Button>
          </CardContent>
        </Card>
      )}

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">{currentKey ? "Theme library" : "Choose a theme"}</h2>
          <p className="text-sm text-muted-foreground">
            Preview shows the theme with your own products. Switching between these themes keeps your pages, menus and sliders.
          </p>
        </div>
        <ThemeGallery slug={store.slug} themes={builderThemes} currentKey={currentKey} />
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Legacy code themes</h2>
          <p className="text-sm text-muted-foreground">The original storefronts. Kept for existing stores.</p>
        </div>
        <ThemeGallery slug={store.slug} themes={legacyThemes} currentKey={currentKey} />
      </section>
    </>
  );
}
