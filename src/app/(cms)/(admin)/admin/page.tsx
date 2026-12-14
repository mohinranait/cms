import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AdminTopbar } from "@/components/layout/admin-topbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/features/auth/server/session";
import { StoreList } from "@/features/stores/components/store-list";
import { listStoresForUser } from "@/features/stores/server/queries";

export const metadata: Metadata = { title: "Stores" };

export default function StoresPage() {
  return (
    <>
      <AdminTopbar />
      <main className="mx-auto w-full max-w-5xl space-y-6 p-4 md:p-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-xl font-semibold">Your stores</h1>
          <Button nativeButton={false} render={<Link href="/admin/new" />}>
            <Plus />
            Create store
          </Button>
        </div>
        <Suspense fallback={<Skeleton className="h-32 w-full" />}>
          <Stores />
        </Suspense>
      </main>
    </>
  );
}

async function Stores() {
  const user = await requireUser();
  const stores = await listStoresForUser(user.id);
  return <StoreList stores={stores} />;
}
