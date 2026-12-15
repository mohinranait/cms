import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck, Globe, Paintbrush, Plug, Plus, Store } from "lucide-react";
import { AdminTopbar } from "@/components/layout/admin-topbar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/features/auth/server/session";
import { StoreList } from "@/features/stores/components/store-list";
import { listStoreOverviews } from "@/features/stores/server/queries";
import { storeSubdomain, storeUrl } from "@/features/storefront/hosts";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage({ searchParams }: PageProps<"/admin">) {
  return (
    <>
      <AdminTopbar />
      <main className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-6">
        <Suspense fallback={<DashboardSkeleton />}>
          <Dashboard searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <Skeleton className="h-12 w-64" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-52" />
        ))}
      </div>
    </>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const [user, { deleted }] = await Promise.all([requireUser(), searchParams]);
  const stores = await listStoreOverviews(user.id);
  const storeUrls = Object.fromEntries(
    stores.map((s) => [s.id, storeUrl(s.customDomain ?? storeSubdomain(s.slug))]),
  );

  const stats = [
    { label: "Stores", value: stores.length, icon: Store },
    { label: "Connected to AMS", value: stores.filter((s) => s.amsConnected).length, icon: Plug },
    { label: "Theme chosen", value: stores.filter((s) => s.themeKey).length, icon: Paintbrush },
    { label: "Custom domains", value: stores.filter((s) => s.customDomain).length, icon: Globe },
  ];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {user.name.split(" ")[0]}</h1>
          <p className="text-sm text-muted-foreground">Manage your stores, themes and domains.</p>
        </div>
        <Button className="w-full sm:w-auto" nativeButton={false} render={<Link href="/admin/new" />}>
          <Plus />
          Create store
        </Button>
      </div>

      {deleted && (
        <Alert>
          <CircleCheck />
          <AlertDescription>The store was deleted.</AlertDescription>
        </Alert>
      )}

      {stores.length > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <Card key={label} size="sm">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="text-2xl font-semibold">{value}</CardContent>
            </Card>
          ))}
        </div>
      )}

      <section className="space-y-3">
        {stores.length > 0 && <h2 className="text-lg font-semibold">Your stores</h2>}
        <StoreList stores={stores} storeUrls={storeUrls} />
      </section>
    </>
  );
}
