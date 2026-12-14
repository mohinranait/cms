"use client";
import { useStoreConfig, useThemeSetting } from "@/themes/shared/store-config-client";
import type { PaginationMeta } from "@glossyglow/types/api.type";
import type { Product } from "@glossyglow/types/product.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React, { useEffect, useState } from "react";
import ProductList from "./ProductList";
import LoadMore from "../utility/LoadMore";
import PaginationWithSummery from "../PaginationWithSummery";

interface ProductsComponentProps {
  products: Product[];
  totalProducts: number;
  meta: PaginationMeta;
  customSearchParams?: Record<string, unknown>;
  apiUrl: string;
  translations?: Translations;
}

const ProductsComponent = ({
  products: getProducts,
  translations,
  totalProducts,
  meta,
  customSearchParams,
  apiUrl,
}: ProductsComponentProps) => {
  const [products, setProducts] = useState([...getProducts]);
  const isInfinityScroll = useThemeSetting("infiniteScroll", false);

  useEffect(() => {
    setProducts([...getProducts]);
  }, [getProducts]);

  return (
    <React.Fragment>
      <ProductList
        products={products}
        customSearchParams={customSearchParams}
      />
      {!isInfinityScroll ? (
        <PaginationWithSummery
          meta={meta}
          totalItemsShowing={products?.length}
        />
      ) : null}

      {isInfinityScroll && totalProducts > 30 ? (
        <LoadMore
          meta={meta}
          setProducts={setProducts}
          apiUrl={apiUrl}
        />
      ) : null}
    </React.Fragment>
  );
};

export default ProductsComponent;
