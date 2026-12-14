'use client';
import type { Category } from "@glossyglow/types/category.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React, { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import SortSelect from "@glossyglow/components/elements/SortSelect";
// import { fetchData } from "@glossyglow/lib/fetch-data";
import FilterMenu from "../elements/FilterMenu";
import ProductFilters from "./ProductFilters";
import FilterPanel from "../side-drawers/FilterPanel";
import PageSize from "../elements/PageSize";
import ColumnIcons from "./ColumnIcon";
import ProductsComponent from "./ProductsComponent";
import FallbackUI from "../elements/fallback-ui";
import NoProducts from "./NoProducts";
import { buildProductQueryParams } from "@glossyglow/utils/query-params";
import { useGetFilterProductsQuery } from "@glossyglow/store/api/searchAPI";
import ProductLoadingSkeleton from "./LoadingSkeleton";


interface ProductsWithFilterProps {
  customSearchParams?: Record<string, string | string[] | number | undefined>;
  category?: Category | null;
  translations?: Translations;
}

const ProductsWithFilter =  ({
  customSearchParams = {},
  category,
  translations = {},
}: ProductsWithFilterProps) => {
  const searchParams = useSearchParams();

  const activeSearchParams = useMemo(() => {
    const paramsObj: Record<string, string | string[] | number> = {};
    if (searchParams) {
      for (const [key, value] of searchParams.entries()) {
        paramsObj[key] = value;
      }
    }
    // ensure category_id from category prop or customSearchParams is kept if not in URL
    if (category?.id) {
      paramsObj.category_id = category.id;
    } else if (customSearchParams?.category_id && !paramsObj.category_id) {
      paramsObj.category_id = customSearchParams.category_id;
    }
    return paramsObj;
  }, [searchParams, category, customSearchParams]);

  // remove unwanted tracking params
  const params = buildProductQueryParams(activeSearchParams, 30);

  const { data: currentData, isLoading, isError } = useGetFilterProductsQuery({ params: params.toString() });
  
  const isProductsLoading = isLoading || !currentData;
  const products = currentData?.data || [];

  const apiUrl = `${params.toString()}`;

  if (isError) {
    return (
      <FallbackUI message="Failed to load products. Please refresh the page." />
    );
  }

  const meta = currentData?.meta || {};
  const totalProducts = meta.total ?? 0;
  const selectedParams = activeSearchParams.sort_type || "";

  return (
    <>
      <h1 className="sr-only">All Products</h1>
      <div className="container mb-3 md:mb-20 pt-4">
        <div className="actions-bar flex justify-between items-center mb-3 pb-4 md:mb-8 border-b">
          <div className="flex items-center gap-48 w-1/2">
            <div>
              <FilterMenu />
            </div>
            <div className="hidden lg:block">
              <PageSize />
            </div>
          </div>
          <div className=" flex gap-4 items-center">
            <ColumnIcons />
            <SortSelect selectedParams={selectedParams as string} />
          </div>
        </div>

        <div className="lg:flex gap-4 ">
          <div className="hidden md:block">
            <ProductFilters category={category} />
          </div>
          <div className=" w-full">
            { isProductsLoading ? <ProductLoadingSkeleton /> :  totalProducts === 0 ? (
              <NoProducts />
            ) : (
              <ProductsComponent
                key={apiUrl}
                products={products}
                translations={translations}
                meta={meta}
                customSearchParams={activeSearchParams}
                totalProducts={totalProducts}
                apiUrl={apiUrl}
              />
            )}
          </div>
        </div>
      </div>
      <FilterPanel category={category} />
    </>
  );
};
export default ProductsWithFilter;
