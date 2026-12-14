"use client";
import { sectionText, type SectionText } from "@/themes/shared/section-text";

import type { Product } from "@glossyglow/types/product.type";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import ProductCard from "@glossyglow/components/cards/ProductCard";
import { TfiAngleRight, TfiAngleLeft } from "react-icons/tfi";
import { siteConfig } from "@glossyglow/config/site";
import { useMediaQuery } from "@glossyglow/hooks/useMediaQuery";
import { cn } from "@glossyglow/utils";
//** Swiper Slider
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";

const MostLovedProducts = ({ products, text }: { products: Product[]; text?: SectionText }) => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  return (
    <div className="container ">
      <div className="flex justify-between items-center">
        <div>
          <div className="bg-white pr-20 pl-4 pb-2  relative">
            <p className="font-title  text-lg md:text-2xl font-semibold">
              {sectionText(text, "title", "Most Loved Products")}
            </p>
          </div>
        </div>
        <div
          className={cn(
            " items-center pr-5 gap-2 flex",
            isMobile && "pb-2 pr-0",
          )}
        >
          <button
            type="button"
            className="loved_custom_prev_b flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all duration-200 hover:border-black hover:bg-black hover:text-white"
            aria-label="Previous products"
          >
            <TfiAngleLeft className="text-sm" />
          </button>

          <button
            type="button"
            className="loved_custom_next_b flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all duration-200 hover:border-black hover:bg-black hover:text-white"
            aria-label="Next products"
          >
            <TfiAngleRight className="text-sm" />
          </button>
        </div>
      </div>
      <div className="pt-2">
        <div className="relative">
          <Swiper
            modules={[Navigation]}
            slidesPerView={4}
            breakpoints={{
              0: {
                slidesPerView: 2,
                spaceBetween: 8,
              },
              640: {
                slidesPerView: 2,
                spaceBetween: 8,
              },
              768: {
                slidesPerView: 3,
                spaceBetween: 8,
              },
              1024: {
                slidesPerView: 4,
              },
              1200: {
                slidesPerView: 5,
              },
            }}
            spaceBetween={20}
            loop={false}
            navigation={{
              prevEl: ".loved_custom_prev_b",
              nextEl: ".loved_custom_next_b",
            }}
            onBeforeInit={(swiper) => {
              if (typeof swiper.params.navigation === "object" && swiper.params.navigation) {
                swiper.params.navigation.prevEl = ".loved_custom_prev_b";
                swiper.params.navigation.nextEl = ".loved_custom_next_b";
              }
            }}
            className="!py-1 product-section-initial-design"
            passiveListeners={true}
            touchStartPreventDefault={false}
          >
            {products?.map((product, i) => (
              <SwiperSlide key={i}>
                <ProductCard
                  className="border border-gray-200 shadow-none"
                  product={product}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </div>
  );
};

export default MostLovedProducts;
