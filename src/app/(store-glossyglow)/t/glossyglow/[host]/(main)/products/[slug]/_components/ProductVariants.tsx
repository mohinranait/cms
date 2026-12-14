"use client";

import type { ProductDetails } from "@glossyglow/types/product.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React from "react";
import ProductVariantSelect from "@glossyglow/components/products/ProductVariantSelect";
import { useProductInteractive } from "./ProductInteractiveContext";

interface ProductVariantsProps {
  product: ProductDetails;
  translations: Translations;
}

export default function ProductVariants({ product, translations }: ProductVariantsProps) {
  const {
    selectedVariant,
    setSelectedVariant,
    selectedColor,
    setSelectedColor,
    productViewSwiperRef,
    comboItems,
  } = useProductInteractive();

  // a combo's variants are picked per combo item
  if (
    comboItems?.length ||
    !product?.barcodes?.length ||
    (product?.barcodes?.length === 1 &&
    product.barcodes[0]?.size === "" &&
    product.barcodes[0]?.color === "")
  ) {
    return null;
  }

  return (
    <ProductVariantSelect
      photos={product?.photos}
      productBarCodes={product?.barcodes}
      selectedVariant={selectedVariant ?? null}
      setSelectedVariant={setSelectedVariant!}
      translations={translations}
      ref={productViewSwiperRef}
      setSelectedColor={setSelectedColor!}
      selectedColor={selectedColor || ""}
    />
  );
}
