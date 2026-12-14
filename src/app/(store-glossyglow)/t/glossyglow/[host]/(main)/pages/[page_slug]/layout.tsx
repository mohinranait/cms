import type { ParamsProps } from "@glossyglow/types/api.type";
import type { ReactNode } from "react";
import type { Page } from "@glossyglow/types/page.type";
import type { ApiResponse } from "@glossyglow/types/api.type";

import { fetchData } from "@glossyglow/lib/fetch-data";
import { notFound } from "next/navigation";

export const generateMetadata = async ({ params }: ParamsProps<{ page_slug: string }>) => {
  // const parentMetaData = await parent;
  const { page_slug } = await params;
  let page = {} as Page;
  try {
    const pageRes = await fetchData<ApiResponse<Page>>({ api: `pages/${(await params).page_slug}` });
    page = pageRes?.data || ({} as Page);
    // console.log(`/pages/${page?.slug}`);
    return {
      title: `${page?.title}`,
      // description: `${page?.title} a category of ${parentMetaData.applicationName}`,
      openGraph: {
        title: `${page?.title}`,
        url: `/pages/${page?.slug}`,
      },
      alternates: {
        canonical: `/pages/${page?.slug}`,
      },
    };
  } catch (error) {
    return notFound();
  }
};
export default function DynamicPageLayout({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}
