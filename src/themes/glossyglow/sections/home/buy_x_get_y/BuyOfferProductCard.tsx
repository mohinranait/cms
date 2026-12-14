"use client";
import type { Barcode } from "@glossyglow/types/product.type";
import type { BuyXGetYPickMap, PromotionProduct } from "@glossyglow/types/promotion.type";
import React from "react";
import Image from "next/image";
import { Link } from "@/themes/shared/navigation";
import { useAppSelector } from "@glossyglow/store/hooks";
import { siteConfig } from "@glossyglow/config/site";
import noImage from "@public/assets/images/no-image.png";
import { FiPlus, FiMinus, FiCheck } from "react-icons/fi";
import { HiOutlineSparkles } from "react-icons/hi2";
import { getDiscountPercent } from "@glossyglow/utils/percent";
import useOfferVariant from "./useOfferVariant";

/**
 * Custom Product Card for "Buy X" eligible products in Buy X Get Y campaign.
 * Allows interactive color/size selection and quantity control for each variant.
 */
interface BuyOfferProductCardProps {
    product: PromotionProduct;
    selectedItemsMap?: BuyXGetYPickMap;
    onUpdateQuantity: (product: PromotionProduct, barcode: Barcode | null, delta: number) => void;
}

const BuyOfferProductCard = ({ product, selectedItemsMap = {}, onUpdateQuantity, }: BuyOfferProductCardProps) => {
    const { settings } = useAppSelector((state) => state.common);
    const primaryColor = settings?.colors?.primary || "#E11D48";
    const primaryText = settings?.colors?.primary_text || "#FFFFFF";

    const { uniqueColors, uniqueSizes, activeBarcode, activeQuantity, totalProductQuantity, selectedVariantsList, isOutOfStock, isStockLimitReached, handleColorSelect, handleSizeSelect, isSizeOutOfStock, } = useOfferVariant(product, selectedItemsMap);

    // Pricing
    const sellingPrice = activeBarcode ? parseFloat(String(activeBarcode.selling_price)) || 0 : 0;
    const discountPrice = activeBarcode
        ? parseFloat(String(activeBarcode.discount_selling_price ?? activeBarcode.selling_price)) || 0
        : 0;
    const finalPrice = discountPrice > 0 ? discountPrice : sellingPrice;
    const hasDiscount = sellingPrice > finalPrice && finalPrice > 0;

    return (<div className={`group relative flex flex-col justify-between bg-white rounded-xl border transition-all duration-300 shadow-sm hover:shadow-md overflow-hidden ${totalProductQuantity > 0 ? "border-primary ring-1 ring-primary/20" : "border-slate-200 hover:border-slate-300"}`}>
      {/* Top badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        {hasDiscount && (<span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-bold bg-rose-600 text-white shadow-sm">
            {getDiscountPercent(sellingPrice, finalPrice)}% OFF
          </span>)}
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-semibold bg-amber-500/90 text-white shadow-sm">
          <HiOutlineSparkles size={10}/>
          Offer
        </span>
      </div>

      {/* Selected badge */}
      {totalProductQuantity > 0 && (<div className="absolute top-2 right-2 z-10">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold shadow-sm" style={{ backgroundColor: primaryColor, color: primaryText }}>
            <FiCheck size={11}/>
            {totalProductQuantity} in Offer
          </span>
        </div>)}

      {/* Product Image - Compact Height */}
      <div className="relative w-full aspect-square max-h-44 sm:max-h-48 bg-slate-50 overflow-hidden">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <Image src={product.image || noImage} alt={product.product_name || "Product"} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw" className="object-cover object-top transition-transform duration-300 group-hover:scale-105"/>
        </Link>
      </div>

      {/* Card Content */}
      <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between">
        <div>
          {/* Title */}
          <h3 className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-1 leading-snug hover:text-primary transition-colors">
            <Link href={`/products/${product.slug}`} title={product.product_name}>
              {product.product_name}
            </Link>
          </h3>

          {/* Pricing */}
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-sm sm:text-base font-bold text-slate-900">
              {siteConfig.currency.sign} {finalPrice}
            </span>
            {hasDiscount && (<del className="text-[11px] sm:text-xs text-slate-400 font-normal">
                {siteConfig.currency.sign} {sellingPrice}
              </del>)}
          </div>

          {/* Variant Selectors: Colors */}
          {uniqueColors.length > 0 && (<div className="mt-1.5">
              <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-0.5">
                Color: <span className="text-slate-800 capitalize font-medium">{activeBarcode?.color || "Default"}</span>
              </span>
              <div className="flex flex-wrap gap-1">
                {uniqueColors.map((color) => {
                const isSelected = activeBarcode?.color === color;
                return (<button key={color} type="button" onClick={() => handleColorSelect(color)} className={`px-1.5 py-0.5 text-[10px] rounded border font-medium transition-all ${isSelected
                        ? "border-primary bg-primary/10 text-primary font-bold"
                        : "border-slate-200 text-slate-700 bg-white hover:border-slate-300"}`}>
                      {color}
                    </button>);
            })}
              </div>
            </div>)}

          {/* Variant Selectors: Sizes */}
          {uniqueSizes.length > 0 && (<div className="mt-1.5">
              <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-0.5">
                Size: <span className="text-slate-800 uppercase font-medium">{activeBarcode?.size || "Default"}</span>
              </span>
              <div className="flex flex-wrap gap-1">
                {uniqueSizes.map((size) => {
                const isSelected = activeBarcode?.size === size;
                const isSizeOut = isSizeOutOfStock(size);

                return (<button key={size} type="button" disabled={isSizeOut} onClick={() => handleSizeSelect(size)} className={`min-w-[24px] h-6 px-1.5 text-[10px] rounded border font-medium transition-all ${isSelected
                        ? "border-primary bg-primary text-white font-bold"
                        : isSizeOut
                            ? "border-slate-200 text-slate-300 bg-slate-50 cursor-not-allowed line-through"
                            : "border-slate-200 text-slate-700 bg-white hover:border-slate-400"}`}>
                      {size.toUpperCase()}
                    </button>);
            })}
              </div>
            </div>)}

          {/* Selected variants mini pills */}
          {selectedVariantsList.length > 0 && (<div className="mt-2 pt-1.5 border-t border-dashed border-slate-200">
              <span className="block text-[9px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Selected:
              </span>
              <div className="flex flex-wrap gap-1">
                {selectedVariantsList.map(({ barcode, quantity }) => {
                const label = [barcode.color, barcode.size].filter(Boolean).join(" / ") || "Item";
                return (<div key={barcode.id} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-800 border border-slate-200">
                      <span>{label}</span>
                      <span className="px-1 rounded bg-white text-slate-900 font-bold border border-slate-200">
                        ×{quantity}
                      </span>
                      <button type="button" onClick={() => onUpdateQuantity(product, barcode, -1)} className="text-slate-400 hover:text-rose-600 transition-colors ml-0.5" title="Remove one">
                        ×
                      </button>
                    </div>);
            })}
              </div>
            </div>)}
        </div>

        {/* Action Button: Stepper or Add to Offer */}
        <div className="mt-2.5">
          {activeQuantity <= 0 ? (<button type="button" disabled={isOutOfStock || !activeBarcode} onClick={() => onUpdateQuantity(product, activeBarcode, 1)} className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 bg-primary text-white rounded-lg font-semibold text-xs transition-all duration-200 shadow-sm disabled:cursor-not-allowed disabled:opacity-50 active:scale-95">
              <FiPlus size={13}/>
              {isOutOfStock ? "Out of Stock" : "Add to Offer"}
            </button>) : (<div className="flex items-center justify-between bg-slate-100 rounded-lg p-0.5 border border-slate-200">
              <button type="button" onClick={() => onUpdateQuantity(product, activeBarcode, -1)} className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-md bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:text-rose-600 transition-all active:scale-95" aria-label="Decrease quantity">
                <FiMinus size={12}/>
              </button>
              <div className="flex items-center gap-1 px-1">
                <span className="text-xs font-bold text-slate-900">{activeQuantity}</span>
                <span className="text-[9px] text-slate-500 font-medium hidden sm:inline">selected</span>
              </div>
              <button type="button" disabled={isOutOfStock || isStockLimitReached} onClick={() => onUpdateQuantity(product, activeBarcode, 1)} className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-md shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed" style={{ backgroundColor: primaryColor, color: primaryText }} aria-label="Increase quantity">
                <FiPlus size={12}/>
              </button>
            </div>)}
        </div>
      </div>
    </div>);
};

export default BuyOfferProductCard;
