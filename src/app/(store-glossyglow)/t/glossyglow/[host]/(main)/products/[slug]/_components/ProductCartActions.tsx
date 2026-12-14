"use client";

import type { ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React from "react";
import { HiOutlineShoppingCart } from "react-icons/hi2";
import { IoIosFlash } from "react-icons/io";
import { useProductInteractive } from "./ProductInteractiveContext";

interface ProductCartActionsProps {
  product: ProductDetails;
  settings: Settings;
  translations: Translations;
}

export default function ProductCartActions({
  product,
  settings,
  translations,
}: ProductCartActionsProps) {
  const {
    handleAddToCart,
    handleAddAndCheckout,
    selectedVariant,
    comboSelections,
    validateComboSelections,
  } = useProductInteractive();

  return (
    <div className="py-2 pt-6 lg:pt-8 lg:pb-4">
      <div
        className="
          product-actions
          grid
          grid-cols-1
          sm:grid-cols-2
          gap-3
          lg:gap-4
        "
      >
        {/* Add To Cart */}
        <button
          className="
            bg-primary
            py-3
            w-full
            px-4
            lg:px-6
            text-white
            text-center
            active:scale-95
            rounded-lg
          "
          onClick={() => {
            if (validateComboSelections && !validateComboSelections()) return;
            handleAddToCart?.(
              product,
              selectedVariant,
              false,
              Object.values(comboSelections || {}),
            );
          }}
          style={{
            backgroundColor: settings?.colors?.primary,
            color: settings?.colors?.primary_text,
            border: `1px solid ${settings?.colors?.primary_text}`,
          }}
        >
          <HiOutlineShoppingCart size={24} />

          <span className="ml-2">
            {translations?.["add-to-cart"] || "Add to cart"}
          </span>
        </button>

        {/* Buy Now */}
        <button
          onClick={() => {
            if (validateComboSelections && !validateComboSelections()) return;
            handleAddAndCheckout?.(
              product,
              selectedVariant,
              false,
              Object.values(comboSelections || {}),
            );
          }}
          className="
            bg-primary
            py-3
            w-full
            px-4
            lg:px-6
            text-white
            text-center
            active:scale-95
            rounded-lg
          "
          style={{
            backgroundColor: settings?.colors?.primary,
            color: settings?.colors?.primary_text,
            border: `1px solid ${settings?.colors?.primary_text}`,
          }}
        >
          <IoIosFlash size={24} />

          <span className="mr-2 ml-2">
            {translations?.["buy-now"] || "Buy now"}
          </span>
        </button>
      </div>
    </div>
  );
}
