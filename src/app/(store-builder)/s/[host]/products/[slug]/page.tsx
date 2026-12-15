import { SystemPage, pageMetadata } from "@/builder/render/page";
import { productBySlug } from "@/builder/server/ams";
import { getSystemPage } from "@/builder/server/site";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = slug === "__sample" ? null : await productBySlug(slug);
  return pageMetadata(await getSystemPage("product"), {
    title: product ? product.metaTitle || product.name : undefined,
    description: product?.metaDescription || undefined,
    image: product?.image,
  });
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  return <SystemPage kind="product" productSlug={slug} searchParams={searchParams} />;
}
