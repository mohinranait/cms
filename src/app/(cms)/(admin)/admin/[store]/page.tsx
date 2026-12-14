import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Skeleton } from "@/components/ui/skeleton";
import { SetupChecklist } from "@/features/stores/components/setup-checklist";
import { requireStore } from "@/features/stores/server/queries";
import { getThemeConfig } from "@/features/theme/server/queries";
import { listDomains } from "@/features/domains/server/queries";

export const metadata: Metadata = { title: "Home" };

export default function StoreHomePage({ params }: PageProps<"/admin/[store]">) {
  return (
    <>
      <AdminHeader title="Home" />
      <div className="mx-auto w-full max-w-3xl p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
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
  return (
    <SetupChecklist
      store={store}
      themeChosen={!!theme}
      domainConnected={domains.some((d) => d.verifiedAt)}
    />
  );
}
