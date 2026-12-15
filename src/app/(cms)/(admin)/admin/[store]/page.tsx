import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, Mail, MapPin, Phone, Settings } from "lucide-react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { countryOptions } from "@/lib/regions";
import { SetupChecklist } from "@/features/stores/components/setup-checklist";
import { requireStore } from "@/features/stores/server/queries";
import { getThemeConfig } from "@/features/theme/server/queries";
import { listDomains } from "@/features/domains/server/queries";
import { storeSubdomain, storeUrl } from "@/features/storefront/hosts";

export const metadata: Metadata = { title: "Home" };

export default function StoreHomePage({ params }: PageProps<"/admin/[store]">) {
  return (
    <>
      <AdminHeader title="Home" />
      <div className="mx-auto w-full max-w-5xl p-4 md:p-6">
        <Suspense
          fallback={
            <div className="grid gap-6 lg:grid-cols-3">
              <Skeleton className="h-72 lg:col-span-2" />
              <Skeleton className="h-72" />
            </div>
          }
        >
          <StoreHome params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function StoreHome({ params }: Pick<PageProps<"/admin/[store]">, "params">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const [theme, domains] = await Promise.all([getThemeConfig(store.id), listDomains(store.id)]);
  const primary = domains.find((d) => d.verifiedAt && d.isPrimary) ?? domains.find((d) => d.verifiedAt);
  const host = primary?.hostname ?? storeSubdomain(store.slug);
  const country = countryOptions().find((c) => c.value === store.country)?.label ?? store.country;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight">
            {store.name}
            {store.status === "suspended" && <Badge variant="destructive">Suspended</Badge>}
          </h2>
          <a
            href={storeUrl(host)}
            target="_blank"
            rel="noreferrer"
            className="text-sm break-all text-muted-foreground hover:underline"
          >
            {host}
          </a>
        </div>
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<a href={storeUrl(host)} target="_blank" rel="noreferrer" />}
        >
          <ExternalLink />
          View store
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SetupChecklist store={store} themeChosen={!!theme} domainConnected={!!primary} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Store details</CardTitle>
            <CardDescription className="line-clamp-3">{store.description || "No description yet."}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate">{store.contactEmail || "No contact email"}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate">{store.contactPhone || "No contact phone"}</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate">
                {country} · {store.currency} · {store.timezone}
              </span>
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2"
              nativeButton={false}
              render={<Link href={`/admin/${store.slug}/settings`} />}
            >
              <Settings />
              Edit details
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
