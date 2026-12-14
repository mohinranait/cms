import type { Category } from "@glossyglow/types/category.type";
import type { PaginatedResponse } from "@glossyglow/types/api.type";
import Link from "next/link";
import { fetchData } from "@glossyglow/lib/fetch-data";
import CategoryCard from "./components/CategoryCard";
import MobileCategoryExplorer from "./components/MobileCategoryExplorer";
import { excludeCategoryProperties } from "@glossyglow/utils/helpers";

const page = async () => {
  const data = await fetchData<PaginatedResponse<Category>>({
    api: `categories?no_child=0&${excludeCategoryProperties().toString()}`,
  });
  const categories = data?.data || [];
  return (
    <>
      <section className="hidden md:block">
        <div className="breadcrumb breadcrumb-2 mt-2.5 pb-4 pt-5">
          <div className="border-b border-slate-200 pb-5">
            <div className="container flex gap-2 items-center">
              <Link
                href={`/`}
                className="text-base text-slate-600 hover:text-secondary"
              >
                Home
              </Link>
              <Link
                href={`/categories`}
                className="text-base text-slate-900 hover:text-secondary"
              >
                <h1>All Categories</h1>
              </Link>
            </div>
          </div>
        </div>
        <div className="container md:mt-8 mb-4 md:mb-24">
          <div className=" hidden md:grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8  gap-3 md:gap-5 mb-12">
            {categories?.map((category) => (
              <CategoryCard key={category?.id} category={category} />
            ))}
          </div>
        </div>
      </section>

      <MobileCategoryExplorer categories={categories} />
    </>
  );
};

export default page;
