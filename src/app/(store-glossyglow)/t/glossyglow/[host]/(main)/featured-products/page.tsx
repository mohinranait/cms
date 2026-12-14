import type { PaginationMeta } from "@glossyglow/types/api.type";
import type { FeaturedProductInfo } from "@glossyglow/types/product.type";
import type { SearchParamsProps } from "@glossyglow/types/api.type";
import type { FeaturedProductResponse } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { ApiResponse } from "@glossyglow/types/api.type";
import { Suspense } from "react";
import SortSelect from "@glossyglow/components/elements/SortSelect";
import ProductList from "@glossyglow/components/products/ProductList";
import { fetchData } from "@glossyglow/lib/fetch-data";
import PaginationWithSummery from "@glossyglow/components/PaginationWithSummery";
import { Link } from "@/themes/shared/navigation";
import { notFound } from "next/navigation";

// ** Search Fallback
function SearchBarFallback() {
  return <>placeholder</>;
}

const FeaturedProducts = async ({ searchParams }: SearchParamsProps) => {
  const resolvedSearchParams = await searchParams;
  const params = new URLSearchParams(
    Object.entries(resolvedSearchParams).flatMap(([k, v]) =>
      v === undefined ? [] : Array.isArray(v) ? v.map((val) => [k, val]) : [[k, v]],
    ),
  );

  const [settingsRes, featuredProductRes] = await Promise.allSettled([
    fetchData<ApiResponse<Settings>>({ api: `info/basic` }),
    fetchData<FeaturedProductResponse>({ api: `featured-product?${params.toString()}` }),
  ]);

  const settings =
    settingsRes.status === "fulfilled" ? settingsRes.value?.data || ({} as Settings) : ({} as Settings);
  const featuredProductResponse =
    featuredProductRes.status === "fulfilled"
      ? featuredProductRes.value || ({} as FeaturedProductResponse)
      : ({} as FeaturedProductResponse);

  if (!settings?.featured_products_section) return notFound();

  const featuredProductInfo = featuredProductResponse?.featuredProduct || ({} as FeaturedProductInfo);
  const products = featuredProductResponse?.data || [];
  const meta = featuredProductResponse?.meta || ({} as PaginationMeta);

  return (
    <>
      <div
        className="bg-cover bg-top w-full h-[240px] breadcrumb py-6 flex flex-col items-center justify-center text-center"
        style={{
          backgroundImage: `url(${
            featuredProductInfo?.image || "/assets/images/banner/banner.png"
          })`,
        }}
      >
        <div className="container text-center">
          <h3 className="text-2xl font-nomal font-title text-slate-700 mb-3">
            All Featured Products
          </h3>
          <p className="text-xl text-slate-600 mb-3 font-extralight">
            {featuredProductInfo?.name}
          </p>
          <div className="breadcrumb hidden lg:block">
            <Link
              href="/"
              className="text-base text-slate-700 hover:text-primary mr-2"
            >
              Home
            </Link>
            <Link
              href="/featured-products?sort_type=new"
              className="text-base text-slate-700 hover:text-primary ml-2"
            >
              <h1>Featured Products</h1>
            </Link>
          </div>
        </div>
      </div>

      <div className="container lg:mb-20">
        <div className="toolbar flex justify-between items-center bg-slate-50 rounded-xl p-3 my-5">
          <p>Total {products?.length} products</p>
          <Suspense fallback={<SearchBarFallback />}>
            <SortSelect />
          </Suspense>
        </div>
        <ProductList products={products} />
        <PaginationWithSummery
          meta={meta}
          totalItemsShowing={products?.length}
        />
      </div>
    </>
  );
};

export default FeaturedProducts;
