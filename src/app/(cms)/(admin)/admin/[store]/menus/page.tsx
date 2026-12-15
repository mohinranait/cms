import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Menu } from "lucide-react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireStore } from "@/features/stores/server/queries";
import { listMenus } from "@/features/builder/server/queries";
import { countMenuItems } from "@/features/menus/types";
import { CreateMenuForm } from "@/features/menus/components/create-menu-form";

export const metadata: Metadata = { title: "Menus" };

export default function MenusPage({ params }: PageProps<"/admin/[store]/menus">) {
  return (
    <>
      <AdminHeader title="Menus" />
      <div className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <Menus params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Menus({ params }: Pick<PageProps<"/admin/[store]/menus">, "params">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const menus = await listMenus(store.id);
  return (
    <>
      <p className="text-sm text-muted-foreground">
        Menus are shown by Menu widgets in the header, footer or any page. Pick one in the widget&apos;s settings.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {menus.map((m) => (
          <Link key={m.id} href={`/admin/${store.slug}/menus/${m.id}`} className="group">
            <Card className="h-full transition-colors group-hover:border-foreground/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Menu className="size-4 text-muted-foreground" />
                  <span className="truncate">{m.name}</span>
                </CardTitle>
                <CardDescription>
                  <span className="font-mono">{m.handle}</span> · {countMenuItems(m.items)} links
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
      {menus.length === 0 && <p className="text-center text-sm text-muted-foreground">No menus yet. They are created when you pick a builder theme, or add one below.</p>}
      <Card>
        <CardHeader>
          <CardTitle>New menu</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateMenuForm slug={store.slug} />
        </CardContent>
      </Card>
    </>
  );
}
