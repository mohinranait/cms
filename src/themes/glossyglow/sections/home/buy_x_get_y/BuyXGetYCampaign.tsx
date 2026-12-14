"use client";
import type { Barcode } from "@glossyglow/types/product.type";
import type {
    BuyXGetYCampaign as Campaign,
    BuyXGetYPick,
    BuyXGetYPickMap,
    PromotionProduct,
} from "@glossyglow/types/promotion.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React, { useState, useMemo, useRef } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRouter } from "@/themes/shared/navigation";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import { addBuyXGetYBundle, openCartAfterAdd } from "@glossyglow/store/slices/cartSlice";
import { siteConfig } from "@glossyglow/config/site";
import noImage from "@public/assets/images/no-image.png";
import BuyOfferProductCard from "./BuyOfferProductCard";
import FreeGiftProductCard from "./FreeGiftProductCard";
import useBuyXGetYPicks, { updatePickMap } from "./useBuyXGetYPicks";
import { toast } from "react-toastify";
import * as pixel from "@glossyglow/lib/fpixel";
import { sendGTMEvent } from "@next/third-parties/google";
import { Cookies } from "@glossyglow/utils/cookies";
import { useAddToTrackingMutation } from "@glossyglow/store/api/serverSideTrackingAPI";
import { generateUniqueId } from "@glossyglow/utils/get-unique";
import { getBarcodePrice, getPickedQty } from "@glossyglow/lib/promotion";

import { FiShoppingBag, FiGift, FiCheckCircle, FiZap, FiX, FiLayers, FiInfo, } from "react-icons/fi";
import { HiFire, HiSparkles } from "react-icons/hi2";

interface BuyXGetYCampaignProps {
    campaign: Campaign;
    headerColor?: string;
    primaryText?: string;
    translations?: Translations;
}

const sumPickPrice = (picks: BuyXGetYPick[]) => picks.reduce((sum, item) => sum + getBarcodePrice(item.selectedBarCode) * (item.quantity || 0), 0);

const BuyXGetYCampaign = ({ campaign, headerColor, primaryText: primaryTextProp, }: BuyXGetYCampaignProps) => {
    const router = useRouter();
    const pathname = usePathname();
    const dispatch = useAppDispatch();
    const { settings } = useAppSelector((state) => state.common);
    const [AddToConversionAPI] = useAddToTrackingMutation();

    const primaryColor = headerColor || settings?.colors?.primary || "#E11D48";
    // Prefer the server-provided value so SSR and hydration render the same style
    const primaryText = primaryTextProp || settings?.colors?.primary_text || "#FFFFFF";

    const requiredBuyQty = Number(campaign?.buy?.buy_qty) || 1;
    const buyProducts = campaign?.buy?.products || [];
    const groups = useMemo(() => campaign?.get?.groups || [], [campaign]);
    const totalSteps = groups.length + 1;

    // selectedBuy: { [barcodeId]: { product, selectedBarCode, quantity } }
    const [selectedBuy, setSelectedBuy] = useState<BuyXGetYPickMap>({});
    const { selectedFree, groupCurrentCounts, totalCurrentFreeCount, totalTargetFreeQty, areAllFreeGoalsMet, handleUpdateFreeQuantity, freeItemsList, } = useBuyXGetYPicks(groups);

    // Active view tab: 'all' | 'buy' | 'group-0' | 'group-1' ...
    const [activeTab, setActiveTab] = useState("all");
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

    // References for scrolling to sections
    const buySectionRef = useRef<HTMLElement | null>(null);
    const groupRefs = useRef<Record<number, HTMLElement | null>>({});

    const buyItemsList = Object.values(selectedBuy);
    const currentBuyCount = getPickedQty(selectedBuy);
    const isBuyGoalMet = currentBuyCount >= requiredBuyQty;
    const isBundleComplete = isBuyGoalMet && areAllFreeGoalsMet;

    // Pricing calculations
    const totalPaidPrice = sumPickPrice(buyItemsList);
    const totalFreeWorth = sumPickPrice(freeItemsList);

    const handleUpdateBuyQuantity = (product: PromotionProduct, barcode: Barcode | null, delta: number) => {
        if (!barcode)
            return;
        const updated = updatePickMap(selectedBuy, product, barcode, delta);
        if (updated)
            setSelectedBuy(updated);
    };

    // Tracking helpers
    const handleTrackAddToCart = (allBuyItems: BuyXGetYPick[], allFreeItems: BuyXGetYPick[]) => {
        const eventID = generateUniqueId();
        const allProducts = [...allBuyItems, ...allFreeItems].map((i) => i.product);
        const url = window.location.origin + pathname;

        // Meta Pixel
        pixel.event("AddToCart", {
            value: totalPaidPrice,
            currency: "BDT",
            content_ids: allProducts.map((p) => p.id),
            content_type: "product_group",
        }, { eventID });

        // Conversion API
        if (settings?.fb_pixel_id && settings?.fb_access_token) {
            AddToConversionAPI({
                event_id: eventID,
                event_name: "AddToCart",
                url,
                product_ids: allProducts.map((p) => p.id),
                fbp: Cookies.get("_fbp"),
                fbc: Cookies.get("_fbc"),
            });
        }

        // GTM
        if (settings?.gtm_id) {
            sendGTMEvent({
                event: "add_to_cart",
                ecommerce: {
                    currency: "BDT",
                    value: totalPaidPrice,
                    url,
                    fbp: Cookies.get("_fbp"),
                    fbc: Cookies.get("_fbc"),
                    items: [
                        ...allBuyItems.map((item) => ({
                            item_id: item.product.id,
                            item_name: item.product.product_name,
                            price: getBarcodePrice(item.selectedBarCode),
                            quantity: item.quantity,
                        })),
                        ...allFreeItems.map((item) => ({
                            item_id: item.product.id,
                            item_name: `${item.product.product_name} (FREE GIFT)`,
                            price: 0,
                            quantity: item.quantity,
                        })),
                    ],
                },
            });
        }
    };

    // Validation check before bundle actions
    const validateBundle = () => {
        if (currentBuyCount < requiredBuyQty) {
            const remaining = requiredBuyQty - currentBuyCount;
            toast.warning(`Please select ${remaining} more item(s) from the Main Products collection to qualify for the offer.`);
            setActiveTab("buy");
            buySectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            return false;
        }

        for (let i = 0; i < groups.length; i++) {
            const target = Number(groups[i]?.get_qty) || 0;
            const current = groupCurrentCounts[i] || 0;
            if (current < target) {
                toast.info(`🎁 Don't miss your free gifts! Please select ${target - current} more free gift(s) from Bonus Pack ${i + 1}.`);
                setActiveTab(`group-${i}`);
                groupRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
                return false;
            }
        }
        return true;
    };

    // Adds the bundle to the cart; returns false when the selection is not complete
    const addBundle = () => {
        if (!validateBundle())
            return false;

        dispatch(addBuyXGetYBundle({
            buyItems: buyItemsList,
            freeItems: freeItemsList,
            promotionId: campaign.id,
            promotionName: campaign.name,
            settings,
        }));

        handleTrackAddToCart(buyItemsList, freeItemsList);
        setIsReviewModalOpen(false);
        return true;
    };

    const handleAddBundleToCart = () => {
        if (addBundle())
            dispatch(openCartAfterAdd());
    };

    // Buy Now / Instant Checkout
    const handleBuyNow = () => {
        if (addBundle())
            router.push("/checkout");
    };

    // Jump to specific step
    const handleJumpToStep = (tabKey: string, element: HTMLElement | null | undefined) => {
        setActiveTab(tabKey);
        element?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (<div className="relative my-8 sm:my-14 rounded-3xl bg-gradient-to-b from-slate-50/80 via-white to-slate-50/50 p-4 sm:p-4 lg:p-6 border border-slate-200/80 overflow-hidden">
      {/* Decorative gradient blur background */}
      <div className="pointer-events-none absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-20 blur-3xl" style={{ backgroundColor: primaryColor }}/>
      <div className="pointer-events-none absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-20 blur-3xl bg-emerald-400"/>

      {/* ================= SECTION HEADER ================= */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto mb-8 sm:mb-5">
        {/* Deal Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-sm mb-3.5 bg-gradient-to-r from-amber-500 to-rose-500 text-white animate-pulse">
          <HiFire size={16}/>
          <span>EXCLUSIVE COMBO OFFER</span>
          <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-white/70"/>
          <span className="hidden sm:inline-block">
            BUY {requiredBuyQty} GET {totalTargetFreeQty} FREE
          </span>
        </div>

        {/* Campaign Title */}
        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight font-title">
          {campaign.name}
        </h2>

        {/* Subtitle explanation */}
        <p className="mt-2.5 sm:mt-3.5 text-sm sm:text-base  text-slate-600 font-medium max-w-2xl leading-relaxed">
          Order any{" "}
          <span className="font-bold text-slate-900 underline decoration-primary decoration-2">
            {requiredBuyQty} products
          </span>{" "}
          from our Main Collection and claim{" "}
          <span className="font-bold text-emerald-600">{totalTargetFreeQty} free items</span> of
          your choice ({groups.map((g, i) => `${g.get_qty} from Pack ${i + 1}`).join(" + ")})!
        </p>

        {/* Date validity tag if provided */}
        {campaign.end_date && (<div className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
            <FiInfo size={13} className="text-slate-400"/>
            <span>Valid until {campaign.end_date}</span>
          </div>)}
      </div>

      {/* ================= INTERACTIVE STEP INDICATORS ================= */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-5xl mx-auto mb-5">
        {/* Step 1 Indicator */}
        <button type="button" onClick={() => handleJumpToStep("buy", buySectionRef.current)} className={`flex items-center justify-between p-3.5 sm:p-4 rounded-2xl border text-left transition-all ${isBuyGoalMet
            ? "bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20"
            : activeTab === "buy"
                ? "bg-white border-primary shadow-md ring-2 ring-primary/20"
                : "bg-white/90 border-slate-200 hover:border-slate-300"}`}>
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${isBuyGoalMet ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-800"}`}>
              {isBuyGoalMet ? <FiCheckCircle size={18}/> : "1"}
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Step 1: Main Items
              </div>
              <div className="text-sm font-bold text-slate-900">Buy {requiredBuyQty} Products</div>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${isBuyGoalMet ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>
            {currentBuyCount} / {requiredBuyQty}
          </span>
        </button>

        {/* Free pack indicators */}
        {groups.map((group, idx) => {
            const isGroupComplete = groupCurrentCounts[idx] === (Number(group.get_qty) || 0);
            return (<button key={idx} type="button" onClick={() => handleJumpToStep(`group-${idx}`, groupRefs.current[idx])} className={`flex items-center justify-between p-3.5 sm:p-4 rounded-2xl border text-left transition-all ${isGroupComplete
                    ? "bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20"
                    : activeTab === `group-${idx}`
                        ? "bg-white border-emerald-500 shadow-md ring-2 ring-emerald-500/20"
                        : "bg-white/90 border-slate-200 hover:border-slate-300"}`}>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${isGroupComplete
                    ? "bg-emerald-500 text-white"
                    : "bg-emerald-50 text-emerald-800 border border-emerald-200"}`}>
                  {isGroupComplete ? <FiCheckCircle size={18}/> : <FiGift size={16}/>}
                </div>
                <div>
                  <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                    Step {idx + 2}: Free Pack {idx + 1}
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    Pick {group.get_qty} Free Gifts
                  </div>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${isGroupComplete
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-emerald-50 text-emerald-800 border border-emerald-200"}`}>
                {groupCurrentCounts[idx]} / {group.get_qty}
              </span>
            </button>);
        })}
      </div>

      {/* ================= TAB NAVIGATION BUTTONS ================= */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 mb-6">
        <button type="button" onClick={() => setActiveTab("all")} className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${activeTab === "all"
            ? "bg-slate-900 text-white shadow-md"
            : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"}`}>
          <span className="flex items-center gap-1.5">
            <FiLayers size={14}/> View All Sections
          </span>
        </button>

        <button type="button" onClick={() => setActiveTab("buy")} className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${activeTab === "buy"
            ? "bg-slate-900 text-white shadow-md"
            : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"}`}>
          <span className="flex items-center gap-1.5">
            <FiShoppingBag size={14}/> Main Products ({currentBuyCount}/{requiredBuyQty})
          </span>
        </button>

        {groups.map((g, idx) => (<button key={idx} type="button" onClick={() => setActiveTab(`group-${idx}`)} className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${activeTab === `group-${idx}`
                ? "bg-emerald-700 text-white shadow-md"
                : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100/70"}`}>
            <span className="flex items-center gap-1.5">
              <FiGift size={14}/> Bonus Pack {idx + 1} ({groupCurrentCounts[idx]}/{g.get_qty})
            </span>
          </button>))}
      </div>

      {/* ================= SECTIONS RENDER ================= */}

      {/* SECTION 1: MAIN BUY PRODUCTS */}
      {(activeTab === "all" || activeTab === "buy") && (<section ref={buySectionRef} className="relative z-10 mb-12 sm:mb-6 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wider">
                <HiSparkles size={14}/>
                Step 1 of {totalSteps}: Main Products
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-title">
                Choose any {requiredBuyQty} items to qualify
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm text-slate-600 font-medium">Selected:</span>
              <span className={`px-3 py-1 rounded-full text-xs sm:text-sm font-bold ${isBuyGoalMet ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                {currentBuyCount} / {requiredBuyQty} {isBuyGoalMet ? "✓ Complete!" : "items"}
              </span>
            </div>
          </div>

          {/* Grid of Buy Products - Compact Responsive Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-4">
            {buyProducts.map((product) => (<BuyOfferProductCard key={product.id} product={product} selectedItemsMap={selectedBuy} onUpdateQuantity={handleUpdateBuyQuantity}/>))}
          </div>
        </section>)}

      {/* FREE GIFT GROUPS */}
      {groups.map((group, groupIndex) => {
            const isThisTab = activeTab === "all" || activeTab === `group-${groupIndex}`;
            if (!isThisTab)
                return null;

            const targetQty = Number(group.get_qty) || 0;
            const currentQty = groupCurrentCounts[groupIndex] || 0;
            const isGroupComplete = currentQty === targetQty;

            return (<section key={groupIndex} ref={(el) => {
                    groupRefs.current[groupIndex] = el;
                }} className="relative z-10 mb-6 sm:mb-6 scroll-mt-24 p-4 sm:p-6 rounded-3xl bg-emerald-50/40 border border-emerald-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-emerald-200/60">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider">
                  <FiGift size={14}/>
                  Step {groupIndex + 2} of {totalSteps}: Free Gift Pack {groupIndex + 1}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-title">
                  Choose any {targetQty} free gift{targetQty > 1 ? "s" : ""}
                </h3>
                <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
                  Pick the same product/variant or mix different items & sizes — all 100% Free!
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm text-slate-600 font-medium">Claimed:</span>
                <span className={`px-3 py-1 rounded-full text-xs sm:text-sm font-bold ${isGroupComplete ? "bg-emerald-600 text-white shadow-sm" : "bg-amber-100 text-amber-800"}`}>
                  {currentQty} / {targetQty} {isGroupComplete ? "✓ Selected!" : "items"}
                </span>
              </div>
            </div>

            {/* Grid of Free Products - Compact Responsive Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-4">
              {(group.products || []).map((product) => (<FreeGiftProductCard key={product.id} product={product} groupIndex={groupIndex} groupTargetQty={targetQty} groupCurrentQty={currentQty} selectedItemsMap={selectedFree[groupIndex] || {}} onUpdateQuantity={handleUpdateFreeQuantity}/>))}
            </div>
          </section>);
        })}

      {/* ================= BOTTOM OFFER ACTION BAR ================= */}
      <div className="sticky rounded-2xl bg-slate-950/95 backdrop-blur-md text-white p-3.5 sm:p-5 shadow-2xl border border-white/10 max-w-5xl mx-auto transition-all duration-300">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left info: Summary of progress & price */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <span>Bundle Progress:</span>
                <span className="text-white font-bold">
                  {currentBuyCount}/{requiredBuyQty} Buy + {totalCurrentFreeCount}/{totalTargetFreeQty} Free
                </span>
              </div>
              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="text-lg sm:text-2xl font-black text-white">
                  Pay: {siteConfig.currency.sign} {totalPaidPrice}
                </span>
                {totalFreeWorth > 0 && (<span className="text-xs sm:text-sm font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-700/50">
                    Gifts: {siteConfig.currency.sign} {totalFreeWorth} FREE!
                  </span>)}
              </div>
            </div>

            {/* Status notification */}
            <div className="hidden lg:block">
              {isBundleComplete ? (<span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-900/40 border border-emerald-500/40 px-3 py-1 rounded-full">
                  <FiCheckCircle size={14}/> Offer Ready to Claim!
                </span>) : (<span className="inline-flex items-center gap-1 text-xs text-amber-300 bg-amber-950/50 border border-amber-600/40 px-3 py-1 rounded-full">
                  {!isBuyGoalMet
                ? `Pick ${requiredBuyQty - currentBuyCount} more buy item(s)`
                : `Pick ${totalTargetFreeQty - totalCurrentFreeCount} more free gift(s)`}
                </span>)}
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={() => setIsReviewModalOpen(true)} className="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white transition-all border border-white/10">
              Review Bundle
            </button>

            <button type="button" onClick={handleAddBundleToCart} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white text-slate-900 hover:bg-slate-100 transition-all shadow-md active:scale-95">
              <FiShoppingBag size={16}/>
              Add to Cart
            </button>

            <button type="button" onClick={handleBuyNow} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-lg active:scale-95 hover:brightness-110" style={{ backgroundColor: primaryColor, color: primaryText }}>
              <FiZap size={16}/>
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* ================= BUNDLE REVIEW MODAL ================= */}
      {isReviewModalOpen && (<div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: primaryColor }}>
                  <FiGift size={18}/>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    Your Offer Bundle Breakdown
                  </h3>
                  <p className="text-xs text-slate-500">{campaign.name}</p>
                </div>
              </div>
              <button type="button" onClick={() => setIsReviewModalOpen(false)} className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors" aria-label="Close">
                <FiX size={18}/>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
              {/* Selected Paid Items */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  <span>1. Main Paid Items ({currentBuyCount} items)</span>
                  <span>Price</span>
                </div>
                {buyItemsList.length === 0 ? (<p className="text-sm text-slate-400 italic bg-slate-50 p-3 rounded-xl">
                    No main products selected yet.
                  </p>) : (<div className="space-y-2">
                    {buyItemsList.map(({ product, selectedBarCode, quantity }) => {
                    const price = getBarcodePrice(selectedBarCode);
                    const variantLabel = [selectedBarCode.color, selectedBarCode.size]
                        .filter(Boolean)
                        .join(" / ");
                    return (<div key={selectedBarCode.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50">
                          <div className="flex items-center gap-3">
                            <Image src={product.image || noImage} alt={product.product_name} width={44} height={44} className="w-11 h-11 rounded-lg object-cover bg-white border border-slate-200"/>
                            <div>
                              <p className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-1">
                                {product.product_name}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                {variantLabel && <span>{variantLabel}</span>}
                                <span className="font-bold text-slate-800">×{quantity}</span>
                              </div>
                            </div>
                          </div>
                          <span className="text-xs sm:text-sm font-bold text-slate-900">
                            {siteConfig.currency.sign} {price * quantity}
                          </span>
                        </div>);
                })}
                  </div>)}
              </div>

              {/* Selected Free Gifts */}
              {groups.map((group, idx) => {
                const groupItems = Object.values(selectedFree[idx] || {});
                return (<div key={idx}>
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2.5">
                      <span>
                        {idx + 2}. Free Gifts: Bonus Pack {idx + 1} ({groupCurrentCounts[idx]} / {group.get_qty})
                      </span>
                      <span>Free</span>
                    </div>
                    {groupItems.length === 0 ? (<p className="text-sm text-emerald-800/60 italic bg-emerald-50/60 p-3 rounded-xl border border-emerald-100">
                        No free items chosen from this pack yet.
                      </p>) : (<div className="space-y-2">
                        {groupItems.map(({ product, selectedBarCode, quantity }) => {
                            const original = getBarcodePrice(selectedBarCode);
                            const variantLabel = [selectedBarCode.color, selectedBarCode.size]
                                .filter(Boolean)
                                .join(" / ");
                            return (<div key={selectedBarCode.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60">
                              <div className="flex items-center gap-3">
                                <Image src={product.image || noImage} alt={product.product_name} width={44} height={44} className="w-11 h-11 rounded-lg object-cover bg-white border border-emerald-200"/>
                                <div>
                                  <p className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-1">
                                    {product.product_name}
                                  </p>
                                  <div className="flex items-center gap-2 text-xs text-emerald-800">
                                    {variantLabel && <span>{variantLabel}</span>}
                                    <span className="font-bold text-emerald-900">×{quantity}</span>
                                    {original > 0 && (<del className="text-slate-400">
                                        {siteConfig.currency.sign} {original * quantity}
                                      </del>)}
                                  </div>
                                </div>
                              </div>
                              <span className="text-xs sm:text-sm font-black text-emerald-700">FREE</span>
                            </div>);
                        })}
                      </div>)}
                  </div>);
            })}

              {/* Price Calculation Summary */}
              <div className="pt-4 border-t border-slate-200 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Main Products Subtotal:</span>
                  <span className="font-semibold text-slate-900">
                    {siteConfig.currency.sign} {totalPaidPrice}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-600">
                  <span>Free Gifts Value:</span>
                  <span className="font-semibold">
                    {siteConfig.currency.sign} {totalFreeWorth}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Combo Discount:</span>
                  <span>
                    - {siteConfig.currency.sign} {totalFreeWorth}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-base sm:text-lg font-extrabold text-slate-900">
                  <span>Total Amount to Pay:</span>
                  <span style={{ color: primaryColor }}>
                    {siteConfig.currency.sign} {totalPaidPrice}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
              <button type="button" onClick={() => setIsReviewModalOpen(false)} className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-200 transition-colors">
                Close
              </button>
              <button type="button" onClick={handleAddBundleToCart} className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-md">
                <FiShoppingBag size={15}/> Add Bundle to Cart
              </button>
              <button type="button" onClick={handleBuyNow} className="flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition-all shadow-lg hover:brightness-110" style={{ backgroundColor: primaryColor }}>
                <FiZap size={15}/> Buy Now
              </button>
            </div>
          </div>
        </div>)}
    </div>);
};

export default BuyXGetYCampaign;
