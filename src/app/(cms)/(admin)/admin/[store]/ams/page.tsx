import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AmsSettingsForm } from "@/features/stores/components/ams-settings-form";
import { isOwner, requireStore } from "@/features/stores/server/queries";

export const metadata: Metadata = { title: "AMS connection" };

export default function AmsPage({ params }: PageProps<"/admin/[store]/ams">) {
  return (
    <>
      <AdminHeader title="AMS connection" />
      <div className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <Ams params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Ams({ params }: Pick<PageProps<"/admin/[store]/ams">, "params">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const connectedAt = store.settings?.amsConnectedAt;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          Amar Solution 360
          {connectedAt ? <Badge>Connected</Badge> : <Badge variant="secondary">Not connected</Badge>}
        </CardTitle>
        <CardDescription>
          Copy the keys from your business in AMS. Products, categories, brands and orders are loaded with
          these keys. The private key is stored encrypted and never sent to the browser.
          {connectedAt && <> Last tested {connectedAt.toLocaleString("en-GB")}.</>}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isOwner(store) ? (
          <AmsSettingsForm store={store} />
        ) : (
          <Alert>
            <AlertDescription>Only the store owner can view or change the AMS keys.</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
