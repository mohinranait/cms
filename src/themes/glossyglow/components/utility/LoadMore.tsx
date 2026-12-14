"use client";
import type { PaginatedResponse } from "@glossyglow/types/api.type";

import type { Dispatch, SetStateAction } from "react";
import type { PaginationMeta } from "@glossyglow/types/api.type";
import type { Product } from "@glossyglow/types/product.type";
import { useEffect, useState, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import Loader from "../elements/loaders/Loader";
import { useMediaQuery } from "@glossyglow/hooks/useMediaQuery";
import { fetchProducts } from "../actions/fetch-products";

interface LoadMoreProps {
  meta: PaginationMeta;
  setProducts: Dispatch<SetStateAction<Product[]>>;
  apiUrl: string;
}

function LoadMore({ meta, setProducts, apiUrl }: LoadMoreProps) {
  const [pagesLoaded, setPagesLoaded] = useState(1);
  const isMobile = useMediaQuery("(max-width: 768px)");
  const { ref, inView } = useInView();

  // FETCH API call for reload more products
  const loadMoreProducts = useCallback(async () => {
    const nextPage = pagesLoaded + 1;
    if (nextPage > meta?.last_page) return;
    const url = apiUrl + `&page=${nextPage}`;

    const data: unknown = (await fetchProducts(nextPage, { api: url })) || [];
    const newProducts = (data as Partial<PaginatedResponse<Product>>)?.data;
    if (newProducts && newProducts.length > 0) {
      setProducts((prevProducts) => [...prevProducts, ...newProducts]);
      setPagesLoaded(nextPage);
    }
  }, [pagesLoaded, apiUrl]);

  useEffect(() => {
    if (inView) {
      // Call reload product method
      loadMoreProducts();
    }
  }, [inView, loadMoreProducts]);

  return (
    <>
      {pagesLoaded + 1 > meta.last_page ? null : (
        <div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-hidden"
          ref={ref}
        >
          {isMobile ? (
            <div className="col-span-full">
              <Loader />
            </div>
          ) : (
            <>
              <Loader />
              <Loader />
              <Loader />
              <Loader />
              <Loader />
            </>
          )}
        </div>
      )}
    </>
  );
}

export default LoadMore;