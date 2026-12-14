import type { Metadata } from "next";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { env } from "@/lib/env";
import { requireStore } from "@/features/stores/server/queries";
import { listDomains } from "@/features/domains/server/queries";
import { AddDomainForm } from "@/features/domains/components/add-domain-form";
import { DomainCard } from "@/features/domains/components/domain-card";
import { rootDomain, storeSubdomain, storeUrl } from "@/features/storefront/hosts";

export const metadata: Metadata = { title: "Domains" };

export default function DomainsPage({ params }: PageProps<"/admin/[store]/domains">) {
  return (
    <>
      <AdminHeader title="Domains" />
      <div className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <Domains params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Domains({ params }: Pick<PageProps<"/admin/[store]/domains">, "params">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const domains = await listDomains(store.id);
  const subdomain = storeSubdomain(store.slug);
  const cnameTarget = env.STORE_CNAME_TARGET || `stores.${rootDomain().split(":")[0]}`;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Free subdomain <Badge variant="secondary">Always on</Badge>
          </CardTitle>
          <CardDescription>Your store is available here even without your own domain.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm break-all">{subdomain}</span>
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<a href={storeUrl(subdomain)} target="_blank" rel="noreferrer" />}
          >
            <ExternalLink />
            Open
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Connect your domain</CardTitle>
          <CardDescription>
            Use a subdomain like shop.example.com (CNAME) or a root domain like example.com (A record).
            SSL is issued automatically once the domain points here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AddDomainForm slug={store.slug} />
        </CardContent>
      </Card>

      {domains.map((d) => (
        <DomainCard
          key={d.id}
          slug={store.slug}
          domain={d}
          cnameTarget={cnameTarget}
          serverIp={env.STORE_IP}
        />
      ))}
    </>
  );
}
