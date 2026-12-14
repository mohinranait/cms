"use client";
import type { HomeCategory } from "@glossyglow/types/category.type";
//** Swiper Slider
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import ProductCard from "@glossyglow/components/cards/ProductCard";
import { TfiAngleRight, TfiAngleLeft } from "react-icons/tfi";
import { siteConfig } from "@glossyglow/config/site";
import Image from "next/image";
import { useAppSelector } from "@glossyglow/store/hooks";
import { cn } from "@glossyglow/utils";
import { useMediaQuery } from "@glossyglow/hooks/useMediaQuery";

const BeautyCareSlider = ({ category }: { category: HomeCategory }) => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const { settings } = useAppSelector((state) => state.common);
  const catId = category?.category?.id;
  const products = category?.products || [];

  return (
    <div className="container">
      <div
        className="  rounded-3xl"
        style={{
          backgroundColor: isMobile ? "" : `color-mix(in srgb, ${settings?.colors?.primary} 10%, transparent)`,
        }}
      >
        <div className="flex  justify-between items-center">
          <div>
            <div className="md:bg-white md:min-h-[60px] pr-20 pl-4 pt-3 md:pt-0 md:pb-2  relative">
              <span className="hidden md:block w-7 h-7 rounded-full bg-transparent absolute left-0 -bottom-7 shadow-[-9px_-9px_0px] shadow-white "></span>

              <Image
                src={"/shape.png"}
                className=" hidden md:block absolute h-full -right-20 w-20 "
                height={100}
                width={100}
                alt="Image"
              />
              <p className="font-title  text-lg md:text-2xl align-middle font-semibold">
                {category?.category?.category_name}
              </p>
              {/* <p className="text-sm text-gray-700 mb-1 ">Up to 69% discount for limited time 🔥</p> */}
            </div>
          </div>
          <div className={cn(" items-center pr-5 gap-2 flex", isMobile && "pb-2 pr-0")}>
            <button
              type="button"
              className={`custom_prev_${catId} flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all duration-200 hover:border-black hover:bg-black hover:text-white`}
              aria-label={`Previous ${category?.category?.category_name || "category"} products`}
            >
              <TfiAngleLeft className="text-sm" />
            </button>

            <button
              type="button"
              className={`custom_next_${catId} flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all duration-200 hover:border-black hover:bg-black hover:text-white`}
              aria-label={`Next ${category?.category?.category_name || "category"} products`}
            >
              <TfiAngleRight className="text-sm" />
            </button>
          </div>
        </div>
        <div className="md:p-5">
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
                prevEl: `.custom_prev_${catId}`,
                nextEl: `.custom_next_${catId}`,
              }}
              onBeforeInit={(swiper) => {
                if (typeof swiper.params.navigation === "object" && swiper.params.navigation) {
                  swiper.params.navigation.prevEl = `.custom_prev_${catId}`;
                  swiper.params.navigation.nextEl = `.custom_next_${catId}`;
                }
              }}
              passiveListeners={true}
              touchStartPreventDefault={false}
            >
              {products?.map((product, i) => (
                <SwiperSlide key={i}>
                  <ProductCard
                    product={product}
                    className={isMobile ? 'border shadow-none':''}
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BeautyCareSlider;
