import { Suspense } from "react";
import SortSelect from "@basic/components/elements/SortSelect";
import ProductList from "@basic/components/products/ProductList";
import { fetchData } from "@basic/lib/fetch-data";
import PaginationWithSummery from "@basic/components/PaginationWithSummery";
import { Link } from "@/themes/shared/navigation";
import { notFound } from "next/navigation";
import type { ApiResponse, FeaturedProductInfo, FeaturedProductResponse, PageProps, PaginationMeta, SiteSettings } from "@basic/types";

// ** Search Fallback
function SearchBarFallback() {
  return <>placeholder</>;
}

const FeaturedProducts = async ({ searchParams }: PageProps) => {
  // query values are strings here (same as before: arrays become "a,b")
  const params = new URLSearchParams((await searchParams) as Record<string, string>);

  const [settingsRes, featuredProductRes] = await Promise.allSettled([
    fetchData<ApiResponse<SiteSettings>>({ api: `info/basic` }),
    fetchData<FeaturedProductResponse>({ api: `featured-product?${params.toString()}` }),
  ]);

  const settings: SiteSettings =
    settingsRes.status === "fulfilled" ? settingsRes.value?.data || {} : {};
  const featuredProductResponse: FeaturedProductResponse =
    featuredProductRes.status === "fulfilled"
      ? featuredProductRes.value || {}
      : {};

  if (!settings?.featured_products_section) return notFound();

  const featuredProductInfo: FeaturedProductInfo = featuredProductResponse?.featuredProduct || {};
  const products = featuredProductResponse?.data || [];
  const meta: Partial<PaginationMeta> = featuredProductResponse?.meta || {};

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
        <ProductList products={products} isfeaturedProduct />
        <PaginationWithSummery
          meta={meta}
          totalItemsShowing={products?.length}
        />
      </div>
    </>
  );
};

export default FeaturedProducts;
