import { CustomPage, pageMetadata } from "@/builder/render/page";
import { getCustomPage } from "@/builder/server/site";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return pageMetadata(await getCustomPage(slug));
}

export default async function OwnPage({ params, searchParams }: Props) {
  const { slug } = await params;
  return <CustomPage slug={slug} searchParams={searchParams} />;
}
