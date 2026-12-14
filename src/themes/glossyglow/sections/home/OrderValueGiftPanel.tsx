"use client";
import type { CartProduct } from "@glossyglow/types/cart.type";
import type { OrderValueGiftPromotion } from "@glossyglow/types/promotion.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React from "react";
import Image from "next/image";
import { useAppSelector } from "@glossyglow/store/hooks";
import { HiOutlineGift, HiOutlineLockClosed, HiCheck, HiOutlineShoppingCart } from "react-icons/hi2";
import noImage from "@public/assets/images/no-image.png";
import { siteConfig } from "@glossyglow/config/site";
import { getPromotionEligibleTotal } from "@glossyglow/lib/checkout";
import { getOrderValueGiftProducts } from "@glossyglow/components/OrderValueGift";
import useCart from "@glossyglow/hooks/useCart";
import useHydrated from "@glossyglow/hooks/useHydrated";
import { cn } from "@glossyglow/utils";

interface GiftCardProps {
    gift: CartProduct;
    isUnlocked: boolean;
    primaryColor: string;
    primaryText: string;
    translations: Translations;
}

const GiftCard = ({ gift, isUnlocked, primaryColor, primaryText, translations }: GiftCardProps) => {
    const { cart } = useAppSelector((state) => state.cart);
    const { handleAddToCart } = useCart();

    const isOutOfStock = !(gift.barcodes || []).some((b) => Number(b.stock_qty) > 0);

    // Same rule as the cart drawer gift list: a gift can be claimed once
    const isInCart = cart?.some((item) => item.is_free_gift &&
        item.promotion_type === "order_value_gift" &&
        String(item.id) === String(gift.id));

    // Without a variant, multi-variant gifts open the size/color drawer; single-variant ones are added directly
    const handleAdd = () => handleAddToCart(gift);

    return (<div className={cn("relative flex flex-col overflow-hidden rounded-xl border bg-white transition-shadow", isInCart ? "border-emerald-400 ring-1 ring-emerald-400/30" : "border-slate-200 hover:shadow-md")}>
      <div className="relative aspect-square bg-slate-50">
        <Image src={gift.image || noImage} alt={gift.product_name || "Gift product"} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw" className={cn("object-cover object-top", !isUnlocked && "grayscale-[40%]")}/>
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase" style={{ backgroundColor: primaryColor, color: primaryText }}>
          <HiOutlineGift className="h-3 w-3"/>
          {translations["free"] || "Free"}
          {Number(gift.get_qty) > 1 && ` × ${gift.get_qty}`}
        </span>
        {!isUnlocked && (<div className="absolute inset-0 flex items-center justify-center bg-white/40">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/80 text-white">
              <HiOutlineLockClosed className="h-5 w-5"/>
            </span>
          </div>)}
      </div>

      <div className="flex flex-1 flex-col p-2.5 sm:p-3">
        <p className="line-clamp-2 text-xs font-semibold leading-snug text-slate-900 sm:text-sm" title={gift.product_name}>
          {gift.product_name}
        </p>
        <p className="mt-0.5 text-sm font-extrabold text-emerald-600">
          {siteConfig.currency.shortForm}0
        </p>

        <div className="mt-auto pt-2.5">
          {isInCart ? (<span className="flex w-full items-center justify-center gap-1 rounded-lg bg-emerald-50 py-2 text-[11px] font-semibold text-emerald-700 sm:text-xs">
              <HiCheck className="h-4 w-4"/>
              {translations["added-to-cart"] || "Added to cart"}
            </span>) : (<button type="button" disabled={!isUnlocked || isOutOfStock} onClick={handleAdd} className="flex w-full items-center justify-center gap-1 whitespace-nowrap rounded-lg py-2 text-[11px] font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:text-xs [&>svg]:mx-0 [&>svg]:shrink-0" style={{ backgroundColor: primaryColor, color: primaryText }}>
              {isOutOfStock ? (translations["out-of-stock"] || "Out of stock") : isUnlocked ? (<>
                  <HiOutlineShoppingCart size={14}/>
                  {translations["add-to-cart"] || "Add to cart"}
                </>) : (<>
                  <HiOutlineLockClosed size={13}/>
                  {translations["locked"] || "Locked"}
                </>)}
            </button>)}
        </div>
      </div>
    </div>);
};

// Shows the gifts a promotion gives away, with progress toward unlocking them.
// Gifts are added at ৳0 with the same payload as the cart drawer's gift list.
interface OrderValueGiftPanelProps {
    promotion: OrderValueGiftPromotion;
    headerColor?: string;
    primaryText?: string;
    translations?: Translations;
}

const OrderValueGiftPanel = ({ promotion, headerColor, primaryText: primaryTextProp, translations = {} }: OrderValueGiftPanelProps) => {
    const { cart: storedCart } = useAppSelector((state) => state.cart);
    // cart comes from localStorage, so count it only after hydration
    const cart = useHydrated() ? storedCart : [];
    const { settings } = useAppSelector((state) => state.common);

    // colors from the server props first, so the server HTML and the first browser render agree
    const primaryColor = headerColor || settings?.colors?.primary || "#0f172a";
    const primaryText = primaryTextProp || settings?.colors?.primary_text || "#fff";

    const minOrderValue = Number(promotion.min_order_value) || 0;
    const eligibleTotal = getPromotionEligibleTotal(cart, promotion.products);
    const isUnlocked = eligibleTotal > 0 && eligibleTotal >= minOrderValue;
    const remaining = Math.max(minOrderValue - eligibleTotal, 0);
    const progress = minOrderValue > 0 ? Math.min((eligibleTotal / minOrderValue) * 100, 100) : 100;

    // gifts have no price fields; the variant drawer shows this
    const gifts = getOrderValueGiftProducts(promotion).map((gift) => ({ ...gift, new_price: 0 }));

    if (!gifts.length)
        return null;

    return (<div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: primaryColor }}>
            <HiOutlineGift className="h-4 w-4"/>
            {translations["your-free-gifts"] || "Free gifts with this offer"}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {isUnlocked ? (translations["gift-unlocked"] || "Unlocked! Add your free gift to the cart.") : (<>
                {translations["add-more-from-products"] || "Add"}{" "}
                <span className="font-semibold text-slate-900">
                  {siteConfig.currency.shortForm}
                  {Math.ceil(remaining)}
                </span>{" "}
                {translations["more-from-products-below"] || "more from the products below to unlock."}
              </>)}
          </p>
        </div>

        <div className="w-full sm:w-64">
          <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-500">
            <span>
              {siteConfig.currency.shortForm}
              {Math.round(eligibleTotal)}
            </span>
            <span>
              {siteConfig.currency.shortForm}
              {minOrderValue}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className={cn("h-full rounded-full transition-all duration-500", isUnlocked && "bg-emerald-500")} style={{ width: `${progress}%`, ...(isUnlocked ? {} : { backgroundColor: primaryColor }) }}/>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5">
        {gifts.map((gift) => (<GiftCard key={gift.id} gift={gift} isUnlocked={isUnlocked} primaryColor={primaryColor} primaryText={primaryText} translations={translations}/>))}
      </div>
    </div>);
};

export default OrderValueGiftPanel;
