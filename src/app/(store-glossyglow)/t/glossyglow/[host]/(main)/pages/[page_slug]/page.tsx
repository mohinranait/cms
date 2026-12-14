import type { ParamsProps } from "@glossyglow/types/api.type";
import type { Page } from "@glossyglow/types/page.type";
import type { ApiResponse } from "@glossyglow/types/api.type";
import Link from "next/link";
import { fetchData } from "@glossyglow/lib/fetch-data";

// ** Imoprt icons
import ViewHTML from "@glossyglow/components/elements/ViewHTML";
import { notFound } from "next/navigation";

const DynamicPage = async ({ params }: ParamsProps<{ page_slug: string }>) => {
  const { page_slug } = await params;

  const [pageRes] = await Promise.allSettled([
    fetchData<ApiResponse<Page>>({ api: `pages/${page_slug}` }),
  ]);

  const page = pageRes.status === "fulfilled" ? pageRes.value?.data || ({} as Page) : ({} as Page);
  if (!page.slug) return notFound();

  return (
    <>
    {/* <h1 className="sr-only">Pages</h1> */}
      <div className="breadcrumb breadcrumb-2 py-5">
        <div className="container">
          <div className="flex gap-1 items-center">
            <Link
              href={`/`}
              className="text-base text-slate-600 hover:text-secondary"
            >
              Home
            </Link>
            <Link
              href={`pages/${page.slug}`}
              className="text-base text-slate-900 hover:text-secondary"
            >
             <h1>{page.title}</h1> 
             
            </Link>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="mb-4">
          <ViewHTML htmlText={page.description} />
        </div>
      </div>
    </>
  );
};

export default DynamicPage;
