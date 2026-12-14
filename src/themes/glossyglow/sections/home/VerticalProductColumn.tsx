"use client";

import type { Product } from "@glossyglow/types/product.type";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { TfiAngleRight, TfiAngleLeft } from "react-icons/tfi";

import "swiper/css";

import ProductVerticalCard from "@glossyglow/components/cards/ProductVerticalCard";

interface VerticalProductColumnProps {
  title?: string;
  products?: Product[];
  column?: number;
}

const VerticalProductColumn = ({
  title,
  products = [],
  column = 1,
}: VerticalProductColumnProps) => {
  const productGroups: Product[][] = [];

  for (let i = 0; i < products.length; i += 4) {
    productGroups.push(products.slice(i, i + 4));
  }

  return (
    <div className="overflow-hidden" >
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="font-title text-xl font-semibold">{title || ""}</p>

        <div className="hidden items-center gap-2 pr-5 lg:flex">
          <button
            type="button"
            className={`custom_prev_${column} flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all hover:border-black hover:bg-black hover:text-white`}
            aria-label="Previous products"
          >
            <TfiAngleLeft className="text-sm" />
          </button>

          <button
            type="button"
            className={`custom_next_${column} flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all hover:border-black hover:bg-black hover:text-white`}
            aria-label="Next products"
          >
            <TfiAngleRight className="text-sm" />
          </button>
        </div>
      </div>

      {/* Products */}
      <div className="mt-4">
        <Swiper
          modules={[Navigation]}
          slidesPerView={1}
          spaceBetween={0}
          loop={false}
          navigation={{
            prevEl: `.custom_prev_${column}`,
            nextEl: `.custom_next_${column}`,
          }}
          onBeforeInit={(swiper) => {
            if (typeof swiper.params.navigation === "object" && swiper.params.navigation) {
              swiper.params.navigation.prevEl = `.custom_prev_${column}`;
              swiper.params.navigation.nextEl = `.custom_next_${column}`;
            }
          }}
        >
          {productGroups.map((group, groupIndex) => (
            <SwiperSlide key={groupIndex}>
              <div className="flex flex-col gap-3">
                {group?.map((product, index) => (
                  <ProductVerticalCard key={product?.id} product={product} />
                ))}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};

export default VerticalProductColumn;
