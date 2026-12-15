import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireStore } from "@/features/stores/server/queries";
import { listMenus, listPages } from "@/features/builder/server/queries";
import { MenuEditor } from "@/features/menus/components/menu-editor";

export const metadata: Metadata = { title: "Edit menu" };

export default function MenuPage({ params }: PageProps<"/admin/[store]/menus/[id]">) {
  return (
    <>
      <AdminHeader title="Edit menu" />
      <div className="mx-auto w-full max-w-4xl space-y-4 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <Editor params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/[store]/menus/[id]">, "params">) {
  const { store: slug, id } = await params;
  const { store } = await requireStore(slug);
  const [menus, pages] = await Promise.all([listMenus(store.id), listPages(store.id)]);
  const menu = menus.find((m) => m.id === id);
  if (!menu) notFound();
  const links = [
    ...pages.filter((p) => p.kind !== "product" && p.kind !== "category").map((p) => ({ value: p.path, label: p.title })),
    { value: "/shop?sort=new", label: "New arrivals" },
    { value: "/shop?sort=best_selling", label: "Best sellers" },
  ];
  return (
    <>
      <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={`/admin/${store.slug}/menus`} />}>
        <ArrowLeft />
        All menus
      </Button>
      <Card>
        <CardContent>
          <MenuEditor key={menu.id} slug={store.slug} menu={{ id: menu.id, handle: menu.handle, name: menu.name, items: menu.items }} links={links} />
        </CardContent>
      </Card>
    </>
  );
}
