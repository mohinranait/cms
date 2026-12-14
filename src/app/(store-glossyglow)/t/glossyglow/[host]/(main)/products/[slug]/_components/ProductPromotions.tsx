"use client";

import type { PriceBreakDiscount, ProductDetails } from "@glossyglow/types/product.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React from "react";
import Image from "next/image";
import { Link } from "@/themes/shared/navigation";
import { AiFillGift } from "react-icons/ai";
import { BsArrowDown } from "react-icons/bs";
import { siteConfig } from "@glossyglow/config/site";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";
import { useProductInteractive } from "./ProductInteractiveContext";
import ComboProducts from "./ComboProducts";

/**
 * Promotion blocks of the product details page: price break (bulk purchase)
 * table, combo item picker and the buy x get y offer. Each shows only while
 * its promotion is on.
 */
interface ProductPromotionsProps {
    product: ProductDetails;
    translations: Translations;
}

export default function ProductPromotions({ product, translations }: ProductPromotionsProps) {
    const promotions = usePromotionFlags();
    const { selectedVariant, comboItems, comboSelections, setComboSelections } = useProductInteractive();

    // Get current variant's price break discounts
    const getCurrentVariantPriceBreaks = () => {
        const currentBarcode = selectedVariant || product?.barcodes?.[0];
        if (!currentBarcode)
            return [];

        // Check if price_break_discounts exists in the product or barcode
        if (product?.price_break_discounts &&
            product.price_break_discounts.length > 0) {
            return product.price_break_discounts;
        }

        // If price_break_discounts is in barcode level
        if (currentBarcode?.price_break_discounts) {
            return currentBarcode.price_break_discounts;
        }

        return [];
    };

    const priceBreaks = getCurrentVariantPriceBreaks();

    // Calculate savings for each price break
    const calculateSavings = (discount: PriceBreakDiscount) => {
        const basePrice = parseFloat(String(selectedVariant?.selling_price || product?.old_price || 0));
        let discountedPrice = basePrice;

        if (discount.discount_type === "fixed") {
            discountedPrice = basePrice - parseFloat(String(discount.discount_value));
        }
        else if (discount.discount_type === "percentage") {
            discountedPrice =
                basePrice * (1 - parseFloat(String(discount.discount_value)) / 100);
        }

        return {
            originalTotal: basePrice * parseFloat(String(discount.min_qty)),
            discountedTotal: discountedPrice * parseFloat(String(discount.min_qty)),
            savings: (basePrice - discountedPrice) * parseFloat(String(discount.min_qty)),
            perPieceSavings: basePrice - discountedPrice,
            discountedPrice: discountedPrice,
        };
    };

    // Format quantity range
    const formatQuantityRange = (discount: PriceBreakDiscount) => {
        const minQty = parseFloat(String(discount.min_qty));
        const maxQty = discount.max_qty ? parseFloat(String(discount.max_qty)) : null;

        if (maxQty) {
            return `${minQty} - ${maxQty}`;
        }
        return `${minQty}+`;
    };

    // Get the best deal (max quantity)
    const getBestDeal = () => {
        if (!priceBreaks || priceBreaks.length === 0)
            return null;

        // Sort by min_qty descending to get the highest quantity deal
        const sorted = [...priceBreaks].sort((a, b) => parseFloat(String(b.min_qty)) - parseFloat(String(a.min_qty)));

        // The last one (highest quantity) with max_qty: null is the best deal
        const bestDeal = sorted.find((d) => d.max_qty === null) || sorted[0];
        return bestDeal;
    };

    const bestDeal = getBestDeal();

    // Free items of the offer: each group gives its get_qty, whatever product is picked in it
    const getProducts = product?.buy_x_get_y?.get_products || [];
    const totalGetQty = getProducts.some((item) => item.group != null)
        ? Object.values(getProducts.reduce<Record<string, number>>((acc, item) => {
            acc[String(item.group)] = Number(item.get_qty || 0);
            return acc;
        }, {})).reduce((total, qty) => total + qty, 0)
        : getProducts.reduce((total, item) => total + Number(item.get_qty || 0), 0);

    return (<>
              {/* ============= NEW: PRICE BREAK DISCOUNT SECTION ============= */}
              {promotions.priceBreak && priceBreaks && priceBreaks.length > 1 && (<div className="mt-5 mb-2 border-2 border-green-400 rounded-xl p-4 bg-green-50">
                  <div className="flex items-center gap-2 mb-3">
                    <AiFillGift className="text-green-600 text-2xl"/>
                    <h4 className="text-base lg:text-lg font-bold font-title text-green-800">
                      {translations["bulk-discount-offer"] ||
                "🎯 Bulk Purchase Offer"}
                    </h4>
                    <span className="ml-auto text-xs bg-green-600 text-white px-2 py-1 rounded-full animate-pulse">
                      {translations["save-more"] || "Save More!"}
                    </span>
                  </div>

                  <p className="text-sm text-green-700 mb-3">
                    {translations["buy-more-save-more"] ||
                "Buy more, save more! Check out our quantity-based discounts below:"}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {priceBreaks.map((discount, index) => {
                const savings = calculateSavings(discount);
                const range = formatQuantityRange(discount);
                const isBestDeal = discount === bestDeal;

                return (<div key={index} className={`relative bg-white rounded-lg p-3 border-2 transition-all hover:shadow-md ${isBestDeal
                        ? "border-green-500 shadow-lg shadow-green-100"
                        : "border-green-200"}`}>
                          {isBestDeal && (<div className="absolute -top-2 -right-2">
                              <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                                {translations["best-deal"] || "BEST DEAL"}
                              </span>
                            </div>)}
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-xs text-slate-500 font-medium">
                                {translations["quantity"] || "Qty"}
                              </p>
                              <p className="text-lg font-bold text-slate-900">
                                {range}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-slate-500 font-medium">
                                {translations["per-piece"] || "Per Piece"}
                              </p>
                              <p className="text-base font-bold text-green-600">
                                {siteConfig.currency.sign}{" "}
                                {savings.discountedPrice.toFixed(2)}
                              </p>
                            </div>
                          </div>

                          <div className="mt-2 pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-500">
                                {translations["you-save"] || "You Save"}
                              </span>
                              <span className="text-sm font-bold text-red-600">
                                {siteConfig.currency.sign}{" "}
                                {savings.perPieceSavings.toFixed(2)}
                                <span className="text-[10px] font-normal text-slate-500">
                                  {" "}
                                  /pc
                                </span>
                              </span>
                            </div>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs text-slate-500">
                                {translations["total-savings"] ||
                        "Total Savings"}
                              </span>
                              <span className="text-sm font-bold text-red-600">
                                {siteConfig.currency.sign}{" "}
                                {savings.savings.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>);
            })}
                  </div>

                  {/* Show total savings if buying max quantity */}
                  {bestDeal && (<div className="mt-3 p-3 bg-green-200 rounded-lg border border-green-300">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <BsArrowDown className="text-green-700 animate-bounce"/>
                          <span className="text-sm font-semibold text-green-800">
                            {translations["best-value"] || "🌟 Best Value"}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-green-700">
                            {translations["save-up-to"] || "Save up to"}
                          </span>
                          <span className="ml-2 font-bold text-green-800">
                            {siteConfig.currency.sign}{" "}
                            {calculateSavings(bestDeal).savings.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>)}
                </div>)}

              {/* Combo Product Section */}
              {comboItems?.length && setComboSelections ? (
                <ComboProducts
                  product={product}
                  comboSelections={comboSelections || {}}
                  setComboSelections={setComboSelections}
                  translations={translations}
                />
              ) : null}

              {/* ============= BUY X GET Y OFFER SECTION ============= */}
              {promotions.buyXGetY && product?.buy_x_get_y ? (<div className="mt-5 mb-2 border-2 border-purple-400 rounded-xl p-4 bg-gradient-to-r from-purple-50 to-pink-50">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="bg-purple-600 text-white p-1.5 rounded-full">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd"/>
                      </svg>
                    </div>
                    <h4 className="text-base lg:text-lg font-bold font-title text-purple-800">
                      {product?.buy_x_get_y?.promotion_name ||
                translations["buy-x-get-y"] ||
                "🎁 Buy X Get Y Offer"}
                    </h4>
                    <span className="ml-auto text-xs bg-purple-600 text-white px-2 py-1 rounded-full animate-pulse">
                      {translations["limited-offer"] || "Limited Offer!"}
                    </span>
                  </div>

                  <p className="text-sm text-purple-700 mb-3 font-medium">
                    {translations["buy-get-offer-desc"] ||
                "Purchase the required quantity and get free products!"}
                  </p>

                  {/* Main Offer Card */}
                  <div className="bg-white rounded-xl p-4 border-2 border-purple-300 shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="bg-purple-100 rounded-full px-4 py-2">
                          <span className="text-lg font-bold text-purple-700">
                            {translations["buy"] || "Buy"}{" "}
                            {product.buy_x_get_y.buy_qty}
                          </span>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                        </svg>
                        <div className="bg-pink-100 rounded-full px-4 py-2">
                          <span className="text-lg font-bold text-pink-700">
                            {translations["get"] || "Get"}{" "}
                            {totalGetQty}{" "}
                            {translations["free"] || "Free"}
                          </span>
                        </div>
                      </div>

                      {/* Total Savings Badge */}
                      <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                        {translations["free-items-worth"] || "Free Items Worth"}{" "}
                        {/* Calculate total price of free products */}
                        {siteConfig.currency.sign}{" "}
                        {product.buy_x_get_y.get_products
                ?.reduce((total, p) => {
                const price = p.barcodes?.[0]?.selling_price ||
                    p.selling_price ||
                    0;
                return total + (parseFloat(String(p.get_qty)) || 0) * (parseFloat(String(price)) || 0);
            }, 0)
                .toFixed(2) || "0.00"}
                      </div>
                    </div>
                  </div>

                  {/* Free Products List */}
                  <div className="mt-4">
                    <h5 className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                      <span className="inline-block w-1 h-4 bg-purple-500 rounded"></span>
                      {translations["you-will-get"] ||
                "You will get these products FREE:"}
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {product.buy_x_get_y.get_products?.map((freeProduct, index) => {
                // Get first variant for display
                const variant = freeProduct.barcodes?.[0];
                const productPrice = variant?.selling_price ||
                    freeProduct.selling_price ||
                    0;

                return (<div key={index} className="bg-white rounded-lg p-3 border border-purple-200 hover:border-purple-400 transition-all hover:shadow-md flex flex-col gap-2 min-w-0">
                              <div className="flex items-start gap-3 min-w-0">
                                <div className="relative shrink-0">
                                  <Image src={freeProduct.image ||
                        "/assets/images/no-image.png"} alt={freeProduct.product_name} width={64} height={64} className="w-16 h-16 rounded-lg object-cover bg-slate-50"/>
                                  <span className="absolute -top-1.5 -right-1.5 bg-green-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                                    FREE
                                  </span>
                                </div>

                                <div className="flex-1 min-w-0">
                                  <Link href={`/products/${freeProduct.slug}`} className="text-sm font-semibold leading-snug text-slate-800 hover:text-purple-600 line-clamp-2 break-words">
                                    {freeProduct.product_name}
                                  </Link>
                                  <div className="flex flex-wrap items-center gap-x-2 mt-1">
                                    <span className="text-xs whitespace-nowrap text-slate-400 line-through">
                                      {siteConfig.currency.sign}{" "}
                                      {Number(productPrice).toFixed(2)}
                                    </span>
                                    <span className="text-xs font-bold text-green-600">
                                      {translations["free"] || "FREE"}
                                    </span>
                                  </div>
                                  <span className="inline-block mt-1 text-[11px] font-semibold whitespace-nowrap text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full">
                                    {translations["qty"] || "Qty"}: {freeProduct.get_qty || 1}
                                  </span>
                                </div>
                              </div>

                              {freeProduct.is_variant && freeProduct.barcodes?.length ? (<div className="flex flex-wrap gap-1">
                                  {freeProduct.barcodes
                            .slice(0, 3)
                            .map((b, idx) => (<span key={idx} className="text-[10px] leading-4 whitespace-nowrap bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                        {[b.color, b.size && `(${b.size})`].filter(Boolean).join(" ")}
                                      </span>))}
                                  {freeProduct.barcodes.length > 3 && (<span className="text-[10px] leading-4 whitespace-nowrap text-slate-400 px-1 py-0.5">
                                      +{freeProduct.barcodes.length - 3}
                                    </span>)}
                                </div>) : null}
                            </div>);
            })}
                    </div>
                  </div>

                  {/* How to Avail Section */}
                  <div className="mt-4 p-3 bg-gradient-to-r from-purple-100/50 to-pink-100/50 rounded-lg border border-purple-200">
                    <div className="flex items-start gap-2">
                      <div className="bg-purple-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mt-0.5 shrink-0">
                        i
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-purple-800">
                          {translations["how-to-avail"] ||
                "How to avail this offer?"}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {translations["buy-x-get-y-instruction"] ||
                `Add ${product.buy_x_get_y.buy_qty} or more quantity of this product to your cart and you will get the free products automatically!`}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
                            {translations["minimum-purchase"] || "Min Purchase"}
                            : {product.buy_x_get_y.buy_qty}{" "}
                            {translations["pcs"] || "pcs"}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-pink-500 rounded-full"></span>
                            {translations["free-items"] || "Free Items"}:{" "}
                            {totalGetQty}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>) : null}
    </>);
}
