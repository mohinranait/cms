import { Suspense } from "react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { siteConfig } from "@/config/site";
import { requireUser } from "@/features/auth/server/session";
import { UserMenu } from "./user-menu";

/** Top bar for account-level pages (store list, create store). */
export function AdminTopbar() {
  return (
    <header className="flex h-14 items-center justify-between border-b px-4 md:px-6">
      <Link href="/admin" className="font-semibold">
        {siteConfig.name}
      </Link>
      <Suspense fallback={<Skeleton className="size-8 rounded-lg" />}>
        <TopbarUser />
      </Suspense>
    </header>
  );
}

async function TopbarUser() {
  const user = await requireUser();
  return <UserMenu user={user} />;
}
