"use client";
import type { Barcode } from "@glossyglow/types/product.type";
import type { BuyXGetYPickMap, PromotionProduct } from "@glossyglow/types/promotion.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React, { useState } from "react";
import Image from "next/image";
import { Link } from "@/themes/shared/navigation";
import { siteConfig } from "@glossyglow/config/site";
import noImage from "@public/assets/images/no-image.png";
import { FiPlus, FiMinus, FiGift, FiCheck } from "react-icons/fi";
import { MdArrowForwardIos } from "react-icons/md";
import SizeChartModal from "@glossyglow/components/modals/SizeChartModal";
import useOfferVariant from "./useOfferVariant";

/**
 * Custom Product Card for Free Gift items in Buy X Get Y campaign.
 * Visually emphasizes 100% Free value, allows variant selection, and respects group quota.
 */
interface FreeGiftProductCardProps {
    product: PromotionProduct;
    groupIndex: number;
    groupTargetQty: number;
    groupCurrentQty: number;
    selectedItemsMap?: BuyXGetYPickMap;
    onUpdateQuantity: (
        groupIndex: number,
        product: PromotionProduct,
        barcode: Barcode | null,
        delta: number,
    ) => void;
    translations?: Translations;
}

const FreeGiftProductCard = ({ product, groupIndex, groupTargetQty, groupCurrentQty, selectedItemsMap = {}, onUpdateQuantity, translations = {}, }: FreeGiftProductCardProps) => {
    const [showSizeChart, setShowSizeChart] = useState(false);
    const { uniqueColors, uniqueSizes, activeBarcode, activeQuantity, totalProductQuantity, selectedVariantsList, isOutOfStock, isStockLimitReached, handleColorSelect, handleSizeSelect, isSizeOutOfStock, } = useOfferVariant(product, selectedItemsMap);

    // Value calculation
    const originalPrice = activeBarcode
        ? parseFloat(String(activeBarcode.discount_selling_price || activeBarcode.selling_price)) || 0
        : 0;

    // Is the group full?
    const isGroupFull = groupCurrentQty >= groupTargetQty;

    return (<div className={`group relative flex flex-col justify-between bg-white rounded-xl border transition-all duration-300 shadow-sm hover:shadow-md overflow-hidden ${totalProductQuantity > 0
            ? "border-emerald-500 ring-1 ring-emerald-500/20"
            : "border-slate-200 hover:border-emerald-200"}`}>
      {/* Top badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-bold bg-emerald-600 text-white shadow-sm">
          <FiGift size={10}/>
          FREE GIFT
        </span>
        {originalPrice > 0 && (<span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-semibold bg-slate-900/80 text-white backdrop-blur-sm">
            Worth {siteConfig.currency.sign} {originalPrice}
          </span>)}
      </div>

      {/* Selected badge */}
      {totalProductQuantity > 0 && (<div className="absolute top-2 right-2 z-10">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-emerald-600 text-white shadow-sm">
            <FiCheck size={11}/>
            {totalProductQuantity} Free
          </span>
        </div>)}

      {/* Product Image - Compact Height */}
      <div className="relative w-full aspect-square max-h-44 sm:max-h-48 bg-emerald-50/40 overflow-hidden">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <Image src={product.image || noImage} alt={product.product_name || "Free Product"} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw" className="object-cover object-top transition-transform duration-300 group-hover:scale-105"/>
        </Link>
      </div>

      {/* Card Content */}
      <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between">
        <div>
          {/* Title */}
          <h3 className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-1 leading-snug hover:text-emerald-700 transition-colors">
            <Link href={`/products/${product.slug}`} title={product.product_name}>
              {product.product_name}
            </Link>
          </h3>

          {product?.size_chart && (<button type="button" className="text-secondary-700 mt-4 flex items-center gap-x-1 text-sm lg:text-base" onClick={() => setShowSizeChart((show) => !show)}>
              <span>{translations["see-size-chart"] || "See Size Chart"}</span>
              <MdArrowForwardIos />
            </button>)}

          {/* Price display: 100% FREE */}
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-sm sm:text-base font-extrabold text-emerald-600">
              FREE ({siteConfig.currency.sign}0)
            </span>
            {originalPrice > 0 && (<del className="text-[11px] sm:text-xs text-slate-400 font-normal">
                {siteConfig.currency.sign} {originalPrice}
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
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800 font-bold"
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
                        ? "border-emerald-600 bg-emerald-600 text-white font-bold"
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
              <span className="block text-[9px] font-semibold text-emerald-800 uppercase tracking-wider mb-1">
                Selected:
              </span>
              <div className="flex flex-wrap gap-1">
                {selectedVariantsList.map(({ barcode, quantity }) => {
                const label = [barcode.color, barcode.size].filter(Boolean).join(" / ") || "Item";
                return (<div key={barcode.id} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 text-[10px] font-semibold text-emerald-800 border border-emerald-200">
                      <span>{label}</span>
                      <span className="px-1 rounded bg-white text-emerald-900 font-bold border border-emerald-300">
                        ×{quantity}
                      </span>
                      <button type="button" onClick={() => onUpdateQuantity(groupIndex, product, barcode, -1)} className="text-emerald-500 hover:text-rose-600 transition-colors" title="Remove one">
                        ×
                      </button>
                    </div>);
            })}
              </div>
            </div>)}
        </div>

        {/* Action Button: Stepper or Select Gift */}
        <div className="mt-2.5">
          {activeQuantity <= 0 ? (<button type="button" disabled={isOutOfStock || isGroupFull || !activeBarcode} onClick={() => onUpdateQuantity(groupIndex, product, activeBarcode, 1)} className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg font-semibold text-xs transition-all duration-200 shadow-sm disabled:cursor-not-allowed disabled:opacity-50 active:scale-95 bg-emerald-600 hover:bg-emerald-700 text-white">
              <FiGift size={13}/>
              {isOutOfStock ? "Out of Stock" : isGroupFull ? "Group Full" : "Select Free Gift"}
            </button>) : (<div className="flex items-center justify-between bg-emerald-50/80 rounded-lg p-0.5 border border-emerald-200">
              <button type="button" onClick={() => onUpdateQuantity(groupIndex, product, activeBarcode, -1)} className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-md bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:text-rose-600 transition-all active:scale-95" aria-label="Decrease quantity">
                <FiMinus size={12}/>
              </button>
              <div className="flex items-center gap-1 px-1">
                <span className="text-xs font-bold text-emerald-800">{activeQuantity}</span>
                <span className="text-[9px] text-emerald-600 font-semibold hidden sm:inline">free</span>
              </div>
              <button type="button" disabled={isOutOfStock || isGroupFull || isStockLimitReached} onClick={() => onUpdateQuantity(groupIndex, product, activeBarcode, 1)} className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-md bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Increase quantity">
                <FiPlus size={12}/>
              </button>
            </div>)}
        </div>
      </div>

      {product?.size_chart && showSizeChart && (<SizeChartModal showModal={showSizeChart} setShowModal={setShowSizeChart} sizeChart={product.size_chart}/>)}
    </div>);
};

export default FreeGiftProductCard;
