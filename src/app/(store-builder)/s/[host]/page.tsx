import { SystemPage, systemPageMetadata } from "@/builder/render/page";

export const generateMetadata = () => systemPageMetadata("home");

export default function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <SystemPage kind="home" searchParams={searchParams} />;
}
