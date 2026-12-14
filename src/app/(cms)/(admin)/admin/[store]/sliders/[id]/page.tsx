import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireStore } from "@/features/stores/server/queries";
import { getSlider } from "@/features/sliders/server/queries";
import { SliderEditor } from "@/features/sliders/components/slider-editor";

export const metadata: Metadata = { title: "Edit slider" };

export default function SliderPage({ params }: PageProps<"/admin/[store]/sliders/[id]">) {
  return (
    <>
      <AdminHeader title="Edit slider" />
      <div className="mx-auto w-full max-w-4xl space-y-4 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <Editor params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/[store]/sliders/[id]">, "params">) {
  const { store: slug, id } = await params;
  const { store } = await requireStore(slug);
  const slider = await getSlider(store.id, id);
  if (!slider) notFound();

  return (
    <>
      <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={`/admin/${store.slug}/sliders`} />}>
        <ArrowLeft />
        All sliders
      </Button>
      <SliderEditor key={slider.id} slug={store.slug} slider={slider} />
    </>
  );
}
