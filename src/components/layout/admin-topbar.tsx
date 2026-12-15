import { Suspense } from "react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { siteConfig } from "@/config/site";
import { requireUser } from "@/features/auth/server/session";
import { EmailVerificationNotice } from "./email-verification-notice";
import { TopbarNav } from "./topbar-nav";
import { UserMenu } from "./user-menu";

/** Top bar for account-level pages (dashboard, create store, account). */
export function AdminTopbar() {
  return (
    <>
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-4 md:px-6">
          <Link href="/admin" className="flex items-center gap-2 font-semibold">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-xs text-primary-foreground">
              {siteConfig.name[0]}
            </span>
            <span className="hidden sm:inline">{siteConfig.name}</span>
          </Link>
          <TopbarNav />
          <div className="ml-auto">
            <Suspense fallback={<Skeleton className="size-8 rounded-lg" />}>
              <TopbarUser />
            </Suspense>
          </div>
        </div>
      </header>
      <EmailVerificationNotice />
    </>
  );
}

async function TopbarUser() {
  const user = await requireUser();
  return <UserMenu user={user} />;
}
