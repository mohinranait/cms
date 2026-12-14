import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GalleryHorizontal } from "lucide-react";
import { AdminHeader } from "@/components/layout/admin-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireStore } from "@/features/stores/server/queries";
import { listSliders } from "@/features/sliders/server/queries";
import { CreateSliderForm } from "@/features/sliders/components/create-slider-form";

export const metadata: Metadata = { title: "Sliders" };

export default function SlidersPage({ params }: PageProps<"/admin/[store]/sliders">) {
  return (
    <>
      <AdminHeader title="Sliders" />
      <div className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-6">
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <Sliders params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Sliders({ params }: Pick<PageProps<"/admin/[store]/sliders">, "params">) {
  const { store: slug } = await params;
  const { store } = await requireStore(slug);
  const sliders = await listSliders(store.id);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>New slider</CardTitle>
          <CardDescription>
            Build a slider here, then show it on a page: Theme → Customize → add a Custom section → Slider widget.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateSliderForm slug={store.slug} />
        </CardContent>
      </Card>

      {sliders.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">No sliders yet.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {sliders.map((s) => (
            <Link key={s.id} href={`/admin/${store.slug}/sliders/${s.id}`} className="group">
              <Card className="h-full transition-colors group-hover:border-foreground/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GalleryHorizontal className="size-4 text-muted-foreground" />
                    <span className="truncate">{s.name}</span>
                  </CardTitle>
                  <CardDescription>
                    {s.slideCount} {s.slideCount === 1 ? "slide" : "slides"} · Updated{" "}
                    {s.updatedAt.toLocaleDateString("en-GB")}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
