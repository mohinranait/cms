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
import { getStoreTheme } from "@/features/theme/server/queries";
import { createPreviewToken } from "@/features/theme/server/preview-token";
import { ThemeGallery } from "@/features/theme/components/theme-gallery";
import { PREVIEW_PARAM, storeSubdomain, storeUrl } from "@/features/storefront/hosts";
import { getThemeSchema, themeSchemas } from "@/themes";

export const metadata: Metadata = { title: "Theme" };

export default function ThemePage({ params }: PageProps<"/admin/[store]/theme">) {
  return (
    <>
      <AdminHeader title="Theme" />
      <div className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <Themes params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Themes({ params }: Pick<PageProps<"/admin/[store]/theme">, "params">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const theme = await getStoreTheme(store.id);
  const url = storeUrl(storeSubdomain(store.slug));

  const gallery = Object.values(themeSchemas).map((s) => ({
    key: s.key,
    name: s.name,
    description: s.description,
    swatch: s.swatch,
    sectionCount: s.defaultHome.length,
    previewUrl: `${url}/?${PREVIEW_PARAM}=${encodeURIComponent(createPreviewToken(store.id, s.key))}`,
  }));

  if (!theme) {
    return (
      <>
        <div>
          <h2 className="text-lg font-semibold">Choose a theme</h2>
          <p className="text-sm text-muted-foreground">
            Pick a design for your store. Preview shows it with your own products. You can customize
            colors and sections after choosing.
          </p>
        </div>
        <ThemeGallery slug={store.slug} themes={gallery} currentKey={null} />
      </>
    );
  }

  const schema = getThemeSchema(theme.themeKey);
  const visibleSections = theme.published.home.filter((s) => s.enabled).length;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2">
            {schema.name}
            <Badge>Live</Badge>
            {theme.hasUnpublishedChanges && <Badge variant="secondary">Unpublished changes</Badge>}
          </CardTitle>
          <CardDescription>
            {visibleSections} sections on the home page
            {theme.publishedAt && <> · Published {theme.publishedAt.toLocaleString("en-GB")}</>}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button nativeButton={false} render={<Link href={`/admin/${store.slug}/editor`} />}>
            <Paintbrush />
            Customize
          </Button>
          <Button variant="outline" nativeButton={false} render={<a href={url} target="_blank" rel="noreferrer" />}>
            <ExternalLink />
            View store
          </Button>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-lg font-semibold">Theme library</h2>
        <p className="text-sm text-muted-foreground">Preview other designs with your products, or switch.</p>
      </div>
      <ThemeGallery slug={store.slug} themes={gallery} currentKey={theme.themeKey} />
    </>
  );
}
