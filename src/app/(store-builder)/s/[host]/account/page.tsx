import { SystemPage, systemPageMetadata } from "@/builder/render/page";

export const generateMetadata = () => systemPageMetadata("account");

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <SystemPage kind="account" searchParams={searchParams} />;
}
