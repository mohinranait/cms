"use client";
import type { Translations } from "@glossyglow/types/translation.type";
import type { Barcode, ProductPhoto } from "@glossyglow/types/product.type";
import type { SwiperRef } from "swiper/react";
import type { RefObject } from "react";
import Image from "next/image";
import React, { forwardRef, useEffect, useState } from "react";
import { groupByKey } from "@glossyglow/utils/format-list";
import { toast } from "react-toastify";
import { useAppSelector } from "@glossyglow/store/hooks";
import { FaCheck } from "react-icons/fa";
import { cn } from "@glossyglow/utils";

interface ProductVariantSelectProps {
  productBarCodes: Barcode[];
  photos?: ProductPhoto[];
  selectedVariant: Barcode | null;
  setSelectedVariant: (variant: Barcode | null) => void;
  translations: Translations;
  selectedColor: string;
  setSelectedColor: (color: string) => void;
}

const ProductVariantSelect = forwardRef<SwiperRef, ProductVariantSelectProps>(
  (
    {
      productBarCodes,
      photos = [],
      selectedVariant,
      setSelectedVariant,
      translations,
      selectedColor,
      setSelectedColor,
    },
    ref
  ) => {
    const { settings } = useAppSelector((state) => state.common);
    const [colorsGroup, setColorsGroup] = useState<Record<string, Barcode[]>>({});
    const colors = Object.keys(colorsGroup);

    const handleVariantSelect = (variantProp: Barcode) => {
      if (
        variantProp.stock_qty <= 0 &&
        settings?.allow_stock_out_product_add_to_cart === 0
      ) {
        setSelectedVariant(null);
        toast.error("Oops! this variant isn't available");
        return;
      }
      setSelectedVariant(variantProp);
    };

    const triggerColorImgToView = (colorName: string) => {
      if (ref) {
        let filteredSlides = photos.filter(
          (slide) => slide.color_name === colorName
        );
        !filteredSlides.length && (filteredSlides = photos);
        (ref as RefObject<SwiperRef>).current.swiper.slideTo(0);
      }
    };

    const handleColorSelect = (colorProp: string) => {
      setSelectedColor(colorProp);

      // auto select size if only one size available for the color
      if (colorsGroup[colorProp].length === 1) {
        let firstVariantOfColor = colorsGroup[colorProp][0];
        handleVariantSelect(firstVariantOfColor);
      }
      // auto select size if only one size available for the color
      else {
        const isSizeAvailable = colorsGroup[colorProp].find(
          (variant) =>
            variant.size === selectedVariant?.size && variant.stock_qty > 0
        );

        isSizeAvailable
          ? setSelectedVariant(isSizeAvailable)
          : setSelectedVariant(null);
      }

      triggerColorImgToView(colorProp);
    };

    useEffect(() => {
      const variants = productBarCodes || [];
      if (variants.length) {
        const colorVariantsGroup = groupByKey(variants, "color");
        setColorsGroup(colorVariantsGroup);

        const tempColors = Object.keys(colorVariantsGroup);
        if (tempColors.length === 1) {
          const firstColor = tempColors[0];
          setSelectedColor(firstColor);
        }
      }
    }, [productBarCodes, setSelectedColor, setSelectedVariant]);

    return (
      <>
        {!(colors.length === 1 && colors[0] === "") ? (
          <div className="product-color mt-4">
            <h4 className="text-slate-900 text-sm lg:text-base font-normal">
              {translations["select-color"] || "Select Color"}: {selectedVariant?.color}
            </h4>
            <div className="flex gap-[10px] lg:gap-3 flex-wrap mt-2 lg:mt-3">
              {colors.map((color) => {
                let colorImgInfo = photos.find(
                  (photo) => photo.color_name === color
                );

                const isSelected = selectedColor === color;

                const boxClassName = cn(
                  "relative rounded-lg border bg-white transition-all duration-200",
                  isSelected
                    ? "border-[var(--color-primary)] ring-1 ring-[var(--color-primary)] shadow-sm"
                    : "border-slate-200 group-hover:border-slate-400 group-hover:shadow-sm",
                );

                const checkBadge = isSelected && (
                  <span className="absolute -top-1.5 -right-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-primary)] text-[var(--color-primary-text)] shadow">
                    <FaCheck size={8} />
                  </span>
                );

                return (
                  <button
                    type="button"
                    key={color}
                    title={color}
                    aria-pressed={isSelected}
                    onClick={() => handleColorSelect(color)}
                    className={cn(
                      "group cursor-pointer",
                      colorImgInfo &&
                        "flex flex-col items-center gap-1.5 w-[64px] lg:w-[72px]",
                    )}
                  >
                    {colorImgInfo ? (
                      <>
                        <span className={cn(boxClassName, "block w-full p-1")}>
                          <span className="block w-full aspect-square overflow-hidden rounded-md bg-slate-50">
                            <Image
                              src={colorImgInfo?.image}
                              alt={color}
                              height={72}
                              width={72}
                              className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                            />
                          </span>
                          {checkBadge}
                        </span>
                        <span
                          className={cn(
                            "w-full line-clamp-2 break-words text-center text-xs lg:text-sm leading-tight",
                            isSelected
                              ? "font-semibold text-slate-900"
                              : "text-slate-600",
                          )}
                        >
                          {color}
                        </span>
                      </>
                    ) : (
                      <span
                        className={cn(
                          boxClassName,
                          "inline-flex items-center px-4 py-2 lg:py-2.5 text-sm lg:text-base",
                          isSelected
                            ? "font-semibold text-slate-900"
                            : "text-slate-700",
                        )}
                      >
                        {color}
                        {checkBadge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* size section */}
        {colorsGroup[selectedColor]?.some((variant) => variant.size !== "") ? (
          <div className="product-size mt-4">
            <div className="font-normal">
              <h4 className="text-slate-900 text-sm lg:text-base">
                {translations["select-variant"] || "Select Variant"}:
              </h4>
            </div>
            <div className="flex gap-2 lg:gap-3 flex-wrap mt-2 lg:mt-3">
              {colorsGroup[selectedColor]?.map((variant) => (
                <div
                  key={variant.id}
                  className={`py-2 lg:py-3 px-4 rounded-lg border text-sm lg:text-base ${
                    selectedVariant?.id === variant.id
                      ? "border-2 border-primary"
                      : "border-slate-300"
                  } cursor-pointer  ${
                    variant.stock_qty <= 0 && settings?.allow_stock_out_product_add_to_cart === 0
                      ? "bg-slate-300 text-slate-400 cursor-not-allowed"
                      : "text-slate-700"
                  }`}
                  onClick={() => handleVariantSelect(variant)}
                >
                  {variant.size}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </>
    );
  }
);

ProductVariantSelect.displayName = "ProductVariantSelect";

export default ProductVariantSelect;
