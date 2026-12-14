"use client";
import React, { useState, useMemo, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import { useGetBuyXGetYPromotionsQuery } from "@glossyglow/store/api/promotionApi";
import { addFreeGiftsToCart, closeBuyXGetYModal, openBuyXGetYModal, setBuyXGetYPromotions, openCartAfterAdd, } from "@glossyglow/store/slices/cartSlice";
import FreeGiftProductCard from "@glossyglow/sections/home/buy_x_get_y/FreeGiftProductCard";
import useBuyXGetYPicks from "@glossyglow/sections/home/buy_x_get_y/useBuyXGetYPicks";
import { findQualifiedCampaign } from "@glossyglow/lib/promotion";
import { toast } from "react-toastify";
import { FiGift, FiX, FiCheckCircle, FiShoppingBag } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";

/**
 * Global Parent Modal for Buy X Get Y Offers.
 * Watches the Redux cart and active promotions.
 * Automatically prompts the user when cart qualifies for free gifts (even if added from product details or other sections).
 * Free gifts are cleaned up by the cart slice when main products are removed or decreased below required quantity.
 */
const BuyXGetYModal = () => {
    const dispatch = useAppDispatch();
    const { cart, isBuyXGetYModalOpen, activeBuyXGetYCampaign } = useAppSelector((state) => state.cart);
    const { translations } = useAppSelector((state) => state.common);
    const { buyXGetY: isOfferOn } = usePromotionFlags();

    // Fetch promotions via RTK Query (only while the offer is on for this business)
    const { data: promoRes } = useGetBuyXGetYPromotionsQuery(undefined, { skip: !isOfferOn });
    const promotions = useMemo(() => (isOfferOn ? promoRes?.data || [] : []), [isOfferOn, promoRes?.data]);

    // Keep Redux cartSlice updated with promotions list
    useEffect(() => {
        if (promotions.length > 0) {
            dispatch(setBuyXGetYPromotions(promotions));
        }
    }, [promotions, dispatch]);

    // Campaign the current cart qualifies for and whose gifts are not all claimed yet
    const qualifiedCampaignInfo = useMemo(() => findQualifiedCampaign(cart, promotions, { unclaimedOnly: true }), [promotions, cart]);

    const [dismissedCampaignId, setDismissedCampaignId] = useState<number | null>(null);
    const prevCartLengthRef = useRef(cart.length);

    // If cart length changes (e.g. user added another item), allow re-triggering modal
    useEffect(() => {
        if (cart.length !== prevCartLengthRef.current) {
            prevCartLengthRef.current = cart.length;
            setDismissedCampaignId(null);
        }
    }, [cart.length]);

    // When cart qualifies and user hasn't explicitly dismissed it: auto-open modal!
    useEffect(() => {
        if (qualifiedCampaignInfo && !isBuyXGetYModalOpen) {
            if (dismissedCampaignId !== qualifiedCampaignInfo.campaign.id) {
                dispatch(openBuyXGetYModal(qualifiedCampaignInfo.campaign));
            }
        }
    }, [qualifiedCampaignInfo, isBuyXGetYModalOpen, dismissedCampaignId, dispatch]);

    // Active campaign being shown in modal
    const activeCampaign = activeBuyXGetYCampaign || qualifiedCampaignInfo?.campaign || null;
    const groups = useMemo(() => activeCampaign?.get?.groups || [], [activeCampaign]);

    const { selectedFree, groupCurrentCounts, totalCurrentFreeCount: totalChosenFree, totalTargetFreeQty: totalTargetFree, handleUpdateFreeQuantity, resetFreePicks, freeItemsList, } = useBuyXGetYPicks(groups);

    // Reset selections whenever active campaign changes
    const [pickedCampaignId, setPickedCampaignId] = useState(activeCampaign?.id);
    if (pickedCampaignId !== activeCampaign?.id) {
        setPickedCampaignId(activeCampaign?.id);
        resetFreePicks();
    }

    // Add chosen free gifts to cart
    const handleConfirmAddFreeGifts = () => {
        if (!activeCampaign)
            return;

        if (freeItemsList.length === 0) {
            toast.warning("Please choose your free gifts first!");
            return;
        }

        dispatch(addFreeGiftsToCart({
            freeItems: freeItemsList,
            promotionId: activeCampaign.id,
            promotionName: activeCampaign.name,
        }));

        dispatch(closeBuyXGetYModal());
        dispatch(openCartAfterAdd());
    };

    const handleClose = () => {
        if (activeCampaign?.id) {
            setDismissedCampaignId(activeCampaign.id);
        }
        dispatch(closeBuyXGetYModal());
    };

    if (!isOfferOn || !isBuyXGetYModalOpen || !activeCampaign) {
        return null;
    }

    return (<div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-slate-100 bg-gradient-to-r from-emerald-50 via-teal-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
              <FiGift size={22}/>
            </div>
            <div>
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded-full mb-0.5">
                <HiSparkles size={12}/>
                Free Gift Offer Unlocked!
              </div>
              <h3 className="text-base sm:text-xl font-extrabold text-slate-900 line-clamp-1 font-title">
                {activeCampaign.name}
              </h3>
              <p className="text-xs text-slate-600 font-medium">
                Your cart qualifies for {totalTargetFree} free gifts! Select your choices below:
              </p>
            </div>
          </div>

          <button type="button" onClick={handleClose} className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-200 transition-colors" aria-label="Close modal">
            <FiX size={20}/>
          </button>
        </div>

        {/* Modal Body: Scrollable Groups */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6 sm:space-y-8">
          {groups.map((group, groupIndex) => {
            const targetQty = Number(group.get_qty) || 0;
            const currentQty = groupCurrentCounts[groupIndex] || 0;
            const isGroupFull = currentQty === targetQty;

            return (<div key={groupIndex} className="p-3.5 sm:p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200/80">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-emerald-200/60">
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-slate-900">
                      Bonus Pack {groupIndex + 1}: Pick {targetQty} Free Gift{targetQty > 1 ? "s" : ""}
                    </h4>
                    <p className="text-xs text-emerald-800">
                      Choose any size & color from this group (100% Free!)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500 font-medium">Status:</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${isGroupFull ? "bg-emerald-600 text-white shadow-sm" : "bg-amber-100 text-amber-800"}`}>
                      {currentQty} / {targetQty} {isGroupFull ? "✓ Full" : "selected"}
                    </span>
                  </div>
                </div>

                {/* Grid of Compact Free Gift Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
                  {(group.products || []).map((product) => (<FreeGiftProductCard key={product.id} product={product} groupIndex={groupIndex} groupTargetQty={targetQty} groupCurrentQty={currentQty} selectedItemsMap={selectedFree[groupIndex] || {}} onUpdateQuantity={handleUpdateFreeQuantity} translations={translations}/>))}
                </div>
              </div>);
        })}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 font-medium">
            <span>Total Free Items Chosen:</span>
            <span className={`font-extrabold px-2 py-0.5 rounded-md ${totalChosenFree === totalTargetFree
            ? "bg-emerald-100 text-emerald-800"
            : "bg-slate-200 text-slate-800"}`}>
              {totalChosenFree} / {totalTargetFree}
            </span>
            {totalChosenFree === totalTargetFree && (<span className="text-emerald-600 font-bold flex items-center gap-1">
                <FiCheckCircle size={14}/> Ready!
              </span>)}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button type="button" onClick={handleClose} className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-200 transition-colors">
              I will choose later
            </button>

            <button type="button" disabled={totalChosenFree === 0} onClick={handleConfirmAddFreeGifts} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
              <FiShoppingBag size={16}/>
              Add Free Gifts to Cart 🎁
            </button>
          </div>
        </div>
      </div>
    </div>);
};

export default BuyXGetYModal;
