import type { ParamsProps } from "@glossyglow/types/api.type";
import type { ReactNode } from "react";
import type { Page } from "@glossyglow/types/page.type";
import type { ApiResponse } from "@glossyglow/types/api.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import { notFound } from "next/navigation";

export const generateMetadata = async ({ params }: ParamsProps<{ blog_slug: string }>) => {
  const { blog_slug } = await params;
  try {
    const res = await fetchData<ApiResponse<Page[]>>({ api: `pages?type=blog&slug=${(await params).blog_slug}` });
    const blog = res?.data?.[0]; // assuming API returns an array
    if (!blog) return notFound();

    return {
      title: `${blog.title || blog.name}`,
      openGraph: {
        title: `${blog.title || blog.name}`,
        url: `/blogs/${blog.slug}`,
        
      },
      alternates: {
        canonical: `/blogs/${blog.slug}`,
      },
    };
  } catch (error) {
    return notFound();
  }
};

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <div className="p-6">{children}</div>;
}
