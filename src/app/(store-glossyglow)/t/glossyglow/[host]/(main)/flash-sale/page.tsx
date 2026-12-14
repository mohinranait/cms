import type { PaginationMeta, SearchParamsProps } from "@glossyglow/types/api.type";
import type { FlashSale, FlashSaleResponse } from "@glossyglow/types/product.type";
import ProductList from "@glossyglow/components/products/ProductList";
import Timer from "@glossyglow/components/elements/Timer";
import { fetchData } from "@glossyglow/lib/fetch-data";
import { notFound } from "next/navigation";
import PaginationWithSummery from "@glossyglow/components/PaginationWithSummery";
import Image from "next/image";
import ViewHTML from "@glossyglow/components/elements/ViewHTML";

const FlashSellingProducts = async ({ searchParams }: SearchParamsProps) => {
  const resolvedSearchParams = await searchParams;
  const params = new URLSearchParams(
    Object.entries(resolvedSearchParams).flatMap(([k, v]) =>
      v === undefined ? [] : Array.isArray(v) ? v.map((val) => [k, val]) : [[k, v]],
    ),
  );

  const flashSaleResponse = await fetchData<FlashSaleResponse>({
    api: `product-flash-sale?per_page=30&${params.toString()}`,
  });

  const flashSaleInfo: Partial<FlashSale> = flashSaleResponse?.flashSale || {};
  const products = flashSaleResponse?.data || [];
  const meta = flashSaleResponse?.meta || ({} as PaginationMeta);

  if (flashSaleResponse?.status === false) {
    return (
      <div className="container py-16">
        <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
          <h2 className="text-2xl font-semibold">
            No Flash Sale Available
          </h2>

          <p className="mt-2 text-gray-500">
            There is no flash sale available at this moment.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* FLASH SALE BANNER */}
      <div className="bg-white pt-4 overflow-hidden">
        {flashSaleInfo?.banner_image && (
          <div className="relative container w-full h-[180px] sm:h-[240px] md:h-[320px]  bg-gray-100">
            <Image
              src={flashSaleInfo.banner_image}
              alt="Flash Sale"
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        )}

        {/* TITLE + TIMER */}
        <div className="container px-3 sm:px-4">
          <div
            className="
              flex
              flex-col
              md:flex-row
              md:items-center
              md:justify-between
              gap-4
              py-4 md:py-6
              border-b border-slate-200
              mb-6 md:mb-8
            "
          >
            <h2 className="font-semibold text-lg sm:text-xl md:text-2xl">
              {flashSaleInfo?.title}
            </h2>

            <div className="shrink-0">
              <div className=" mr-4 px-4 py-1 flex justify-center gap-2 rounded-full bg-[#E9FCD4]">
                Ends in: <Timer targetDate={flashSaleInfo?.expire_time} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PRODUCT LIST */}
      <div className="container px-3 sm:px-4 mb-8 lg:mb-16">
        <ProductList products={products} isFlashSale />
        {/* PAGINATION */}
        {meta?.total > 30 ? (
          <div className="mt-8 md:mt-10">
            <PaginationWithSummery
              meta={meta}
              totalItemsShowing={products?.length}
            />
          </div>
        ) : null}
        <div className="container">
          <div className="mt-4 md:mt-8">
            <ViewHTML htmlText={flashSaleInfo?.flash_sale_note} />
          </div>
        </div>
      </div>
    </>
  );
};

export default FlashSellingProducts;
