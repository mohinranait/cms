import { SystemPage, pageMetadata } from "@/builder/render/page";
import { categoryBySlug } from "@/builder/server/ams";
import { notFound } from "next/navigation";
import { getBuilderSite, getSystemPage } from "@/builder/server/site";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const category = slug === "__sample" ? null : await categoryBySlug(slug);
  return pageMetadata(await getSystemPage("category"), { title: category?.name, description: category?.description || undefined });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const site = await getBuilderSite();
  if (!site.edit && slug !== "__sample" && site.store.ams.publicKey && !(await categoryBySlug(slug))) notFound();
  return <SystemPage kind="category" categorySlug={slug} searchParams={searchParams} />;
}
