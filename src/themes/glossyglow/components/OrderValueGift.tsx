"use client";
import type { CartProduct } from "@glossyglow/types/cart.type";
import type { OrderValueGiftPromotion } from "@glossyglow/types/promotion.type";
import { getPromotionEligibleTotal } from "@glossyglow/lib/checkout";
import { useGetOrderValueGiftQuery } from "@glossyglow/store/api/promotionApi";
import React from "react";
import { useAppSelector } from "@glossyglow/store/hooks";
import OrderValueGiftCard from "./OrderValueGiftCard";
import { siteConfig } from "@glossyglow/config/site";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Mousewheel, Keyboard, Autoplay } from "swiper/modules";
import type { NavigationOptions } from "swiper/types";

import { TfiAngleLeft, TfiAngleRight } from "react-icons/tfi";

/** Gifts of a promotion as cart products, carrying what the cart needs to keep or drop them */
export const getOrderValueGiftProducts = (
  promotion: OrderValueGiftPromotion | undefined,
): CartProduct[] =>
  promotion?.gifts?.map((gift) => ({
    ...gift,
    min_order_value: promotion.min_order_value,
    promotion_id: promotion.discount_id,
    // Kept on the gift cart item so the cart can drop it when the condition breaks
    eligible_products: (promotion.products || []).map(({ id }) => ({ id })),
  })) || [];

const OrderValueGift = () => {
  const { cart } = useAppSelector((state) => state.cart);
  const { data } = useGetOrderValueGiftQuery();

  const valueGifts = data?.data || [];

  // If the promotion lists `products`, only those cart items count toward min_order_value
  const selectedValueGift = valueGifts.find((gift) => {
    const eligibleTotal = getPromotionEligibleTotal(cart, gift?.products);
    return eligibleTotal > 0 && Number(gift?.min_order_value) <= eligibleTotal;
  });

  const products = getOrderValueGiftProducts(selectedValueGift);

  if (!products.length) {
    return null;
  }

  return (
    <div className="pb-3">
      <div className="mb-1 flex items-center justify-between">
        <p>
          Free Gift Unlocked at {siteConfig.currency.shortForm}
          {selectedValueGift?.min_order_value}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="custom_prev_order_gift flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all hover:border-black hover:bg-black hover:text-white"
            aria-label="Previous products"
          >
            <TfiAngleLeft className="text-sm" />
          </button>

          <button
            type="button"
            className="custom_next_order_gift flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all hover:border-black hover:bg-black hover:text-white"
            aria-label="Next products"
          >
            <TfiAngleRight className="text-sm" />
          </button>
        </div>
      </div>

      <Swiper
        slidesPerView="auto"
        spaceBetween={8}
        loop={products.length > 1}
        watchOverflow={false}
        autoplay={{
          delay: 2500,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        mousewheel
        keyboard
        modules={[Navigation, Mousewheel, Keyboard, Autoplay]}
        navigation={{
          prevEl: ".custom_prev_order_gift",
          nextEl: ".custom_next_order_gift",
        }}
        onBeforeInit={(swiper) => {
          const navigation = swiper.params.navigation as NavigationOptions;
          navigation.prevEl = ".custom_prev_order_gift";
          navigation.nextEl = ".custom_next_order_gift";
        }}
        className="!overflow-hidden"
      >
        {products.map((prod) => (
          <SwiperSlide key={prod.id} className="!w-[70%]">
            <OrderValueGiftCard prod={prod} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default OrderValueGift;
