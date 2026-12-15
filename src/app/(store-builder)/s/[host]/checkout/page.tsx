import { SystemPage, systemPageMetadata } from "@/builder/render/page";

export const generateMetadata = () => systemPageMetadata("checkout");

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <SystemPage kind="checkout" searchParams={searchParams} />;
}
