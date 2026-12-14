import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireStore } from "@/features/stores/server/queries";
import { getPaymentSettings } from "@/features/payments/server/queries";
import { BkashForm, SslczForm } from "@/features/payments/components/payment-forms";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage({ params }: PageProps<"/admin/[store]/payments">) {
  return (
    <>
      <AdminHeader title="Payments" />
      <div className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <Payments params={params} />
        </Suspense>
      </div>
    </>
  );
}

function Status({ on }: { on: boolean }) {
  return on ? <Badge>On</Badge> : <Badge variant="secondary">Off</Badge>;
}

async function Payments({ params }: Pick<PageProps<"/admin/[store]/payments">, "params">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const settings = await getPaymentSettings(store.id);

  return (
    <>
      <p className="text-sm text-muted-foreground">
        Online payment gateways for checkout. Which methods customers see is set in AMS; these are the
        gateway credentials this store uses. Secrets are stored encrypted.
      </p>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            SSLCommerz <Status on={!!settings.sslczStoreId} />
          </CardTitle>
          <CardDescription>Cards, mobile banking and net banking.</CardDescription>
        </CardHeader>
        <CardContent>
          <SslczForm slug={store.slug} settings={settings} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            bKash <Status on={!!settings.bkashAppKey} />
          </CardTitle>
          <CardDescription>bKash tokenized checkout.</CardDescription>
        </CardHeader>
        <CardContent>
          <BkashForm slug={store.slug} settings={settings} />
        </CardContent>
      </Card>
    </>
  );
}
