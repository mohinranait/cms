import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AmsSettingsForm } from "@/features/stores/components/ams-settings-form";
import { requireStore } from "@/features/stores/server/queries";

export const metadata: Metadata = { title: "Settings" };

export default function StoreSettingsPage({ params }: PageProps<"/admin/[store]/settings">) {
  return (
    <>
      <AdminHeader title="Settings" />
      <div className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <Settings params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Settings({ params }: Pick<PageProps<"/admin/[store]/settings">, "params">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const connectedAt = store.settings?.amsConnectedAt;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Store details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <div className="text-muted-foreground">Name</div>
            <div className="font-medium">{store.name}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Store URL</div>
            <div className="font-medium">{store.slug}</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            AMS connection
            {connectedAt ? (
              <Badge>Connected</Badge>
            ) : (
              <Badge variant="secondary">Not connected</Badge>
            )}
          </CardTitle>
          <CardDescription>
            Copy the keys from your business in AMS. Products, categories and orders are loaded with
            these keys.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AmsSettingsForm store={store} />
        </CardContent>
      </Card>
    </>
  );
}
