import { SystemPage, systemPageMetadata } from "@/builder/render/page";

export const generateMetadata = () => systemPageMetadata("order-success");

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <SystemPage kind="order-success" searchParams={searchParams} />;
}
