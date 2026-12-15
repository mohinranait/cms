import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { regionOptions } from "@/lib/regions";
import { DeleteStoreDialog } from "@/features/stores/components/delete-store-dialog";
import { StoreSettingsForm } from "@/features/stores/components/store-settings-form";
import { isOwner, requireStore } from "@/features/stores/server/queries";
import { storeSubdomain } from "@/features/storefront/hosts";

export const metadata: Metadata = { title: "Store settings" };

export default function StoreSettingsPage({ params }: PageProps<"/admin/[store]/settings">) {
  return (
    <>
      <AdminHeader title="Store settings" />
      <div className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-[640px] w-full" />}>
          <Settings params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Settings({ params }: Pick<PageProps<"/admin/[store]/settings">, "params">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const owner = isOwner(store);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Store details</CardTitle>
          <CardDescription>
            {owner
              ? "Shown to customers and used for prices, dates and SEO defaults."
              : "Only the store owner can change these."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StoreSettingsForm store={store} regions={regionOptions()} readOnly={!owner} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Store URL</CardTitle>
          <CardDescription>Set when the store was created; it can&apos;t be changed.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="min-w-0">
            <div className="text-muted-foreground">Store slug</div>
            <div className="font-mono font-medium break-all">{store.slug}</div>
          </div>
          <div className="min-w-0">
            <div className="text-muted-foreground">Free subdomain</div>
            <div className="font-mono font-medium break-all">{storeSubdomain(store.slug)}</div>
          </div>
        </CardContent>
      </Card>

      {owner && (
        <Card className="ring-destructive/30">
          <CardHeader>
            <CardTitle className="text-destructive">Delete store</CardTitle>
            <CardDescription>
              Permanently removes the store, its theme, sliders, images, domains and settings from the CMS.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DeleteStoreDialog slug={store.slug} name={store.name} />
          </CardContent>
        </Card>
      )}
    </>
  );
}
