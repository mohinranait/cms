"use client";

import type { ProductDetails } from "@glossyglow/types/product.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React from "react";
import { MdArrowForwardIos } from "react-icons/md";
import SizeChartModal from "@glossyglow/components/modals/SizeChartModal";
import { useProductInteractive } from "./ProductInteractiveContext";

interface ProductSizeChartProps {
  product: ProductDetails;
  translations: Translations;
}

export default function ProductSizeChart({ product, translations }: ProductSizeChartProps) {
  const { showSizeChart, setShowSizeChart } = useProductInteractive();

  if (!product?.size_chart) return null;

  return (
    <>
      <button
        className="
          text-secondary-700
          mt-4
          flex
          items-center
          gap-x-1
          text-sm
          lg:text-base
        "
        onClick={() => setShowSizeChart?.((show) => !show)}
      >
        <span>
          {translations?.["see-size-chart"] || "See Size Chart"}
        </span>

        <MdArrowForwardIos />
      </button>

      {showSizeChart && setShowSizeChart && (
        <SizeChartModal
          showModal={showSizeChart}
          setShowModal={setShowSizeChart}
          sizeChart={product?.size_chart}
        />
      )}
    </>
  );
}
