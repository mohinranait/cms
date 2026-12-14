"use client";
import { useLocale } from "next-intl";
import type { CSSProperties } from "react";
import type { Settings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import {
  useAddToVisitedMutation,
  useGetVisitedProductsQuery,
} from "@glossyglow/store/api/visitedProductsAPI";
import React, { useEffect } from "react";
import { useAppSelector } from "@glossyglow/store/hooks";

import ProductVerticalCard from "@glossyglow/components/cards/ProductVerticalCard";

interface VisitedProductsProps {
  visitedProductId: number;
  settings?: Settings;
  translations: Translations;
}

const VisitedProducts = ({ visitedProductId, settings, translations }: VisitedProductsProps) => {
  const locale = useLocale();
  const { user } = useAppSelector((state) => state.auth);
  const [addToVisited] = useAddToVisitedMutation();
  const { data, isLoading } = useGetVisitedProductsQuery(
    { locale },
    { skip: !user }
  );
  const visitedProducts = data?.data || [];

  // Adding product to visited list
  useEffect(() => {
    if (visitedProductId && user) {
      addToVisited({ product_id: visitedProductId, date: new Date() });
    }
  }, [visitedProductId, user, addToVisited]);

  const productGroups = [];

  for (let i = 0; i < visitedProducts.length; i += 4) {
    productGroups.push(visitedProducts.slice(i, i + 4));
  }

  if (!user) return null;

  return (
    <div className="overflow-hidden border ">
      {/* Header */}
      <div className="flex p-4 items-center justify-between">
        <h3 className="font-title text-xl font-semibold">
          {translations["recently-viewed"] || "Recently Viewed"}
        </h3>
      </div>
      {/* Products */}
      <div
        className="mt-4 max-h-[545px] overflow-y-auto 
        [&::-webkit-scrollbar]:w-[6px]
        [&::-webkit-scrollbar-thumb]:rounded-full
        [&::-webkit-scrollbar-thumb]:bg-[var(--scrollbar-color)]
        [&::-webkit-scrollbar-track]:bg-transparent"
        style={
          {
            "--scrollbar-color": settings?.colors?.primary || "#000000",
          } as CSSProperties
        }
      >
        <div className="flex flex-col gap-3">
          {visitedProducts?.map((product, index) => (
            <ProductVerticalCard key={product?.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default VisitedProducts;
