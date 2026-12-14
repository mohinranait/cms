"use client";

import type { ProductDetails } from "@glossyglow/types/product.type";
import React from "react";
import { useProductInteractive } from "./ProductInteractiveContext";
import ProductViewSlider from "./ProductViewSlider";
import { siteConfig } from "@glossyglow/config/site";

export default function ProductViewSliderWrapper({ product }: { product: ProductDetails }) {
  const { productViewSwiperRef, selectedColor } = useProductInteractive();

  return (
    <ProductViewSlider
      product={product}
      ref={productViewSwiperRef}
      selectedColor={selectedColor || ""}
    />
  );
}
