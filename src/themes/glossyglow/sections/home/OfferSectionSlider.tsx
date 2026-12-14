"use client";
import { sectionText, type SectionText } from "@/themes/shared/section-text";

import type { FlashSale, FlashSaleResponse } from "@glossyglow/types/product.type";
import type { PartialSettings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import { Swiper, SwiperSlide } from "swiper/react";
import { Grid, Navigation } from "swiper/modules";
import ProductCard from "@glossyglow/components/cards/ProductCard";
import { TfiAngleRight, TfiAngleLeft } from "react-icons/tfi";
import { siteConfig } from "@glossyglow/config/site";
import Image from "next/image";
import Timer from "@glossyglow/components/elements/Timer";
import { useAppSelector } from "@glossyglow/store/hooks";
import { useMediaQuery } from "@glossyglow/hooks/useMediaQuery";
import { cn } from "@glossyglow/utils";
import Link from "next/link";
import 'swiper/css/grid';
import { GoArrowUpRight } from "react-icons/go";

interface OfferSectionSliderProps {
  data: FlashSaleResponse;
  translations: Translations;
  settings?: PartialSettings;
}

const OfferSectionSlider = ({
  data,
  translations,
  settings,
  text,
}: OfferSectionSliderProps & { text?: SectionText }) => {
  // const { settings, translations } = useAppSelector((state) => state.common);
  const isMobile = useMediaQuery("(max-width: 768px)");

  const flashSaleInfo: Partial<FlashSale> = data?.flashSale || {};
  const products = data?.data || [];

  return (
    <div className="container">
      <div
        className="  rounded-3xl"
        style={{
          backgroundColor: isMobile
            ? ""
            : `color-mix(in srgb, ${settings?.colors?.primary} 10%, transparent)`,
        }}
      >
        <div className="flex justify-between items-center">
          <div>
            <div
              className={cn("bg-white pr-6 sm:pr-20 pl-4 pb-2  relative", "")}
            >
              <span className="w-7 h-7 rounded-full bg-transparent absolute left-0 -bottom-7 shadow-[-9px_-9px_0px] shadow-white "></span>
              <Image
                src={"/shape.png"}
                className="absolute hidden md:block h-full -right-20 w-20 "
                height={100}
                width={100}
                alt="Image"
              />
              <p className="font-title text-lg lg:text-2xl font-semibold">
                {flashSaleInfo?.title}
              </p>
              <p className="text-sm hidden lg:block text-gray-700 mb-1 ">
                {sectionText(text, "subtitle", translations["flash-sale-subtitle"] || "Amazing Beauty Deals, Just for You")}
              </p>
            </div>
          </div>
          <div className="flex mb-1 items-center">
            <div className="hidden mr-4 px-4 py-1 md:flex gap-2 rounded-full bg-[#E9FCD4]">
              Ends in: <Timer targetDate={flashSaleInfo?.expire_time} />
            </div>

            {isMobile ? (
              <Link
                href={"/flash-sale"}
                className="flex items-center gap-3 font-semibold text-sm rounded-3xl pl-4 py-1 pr-1"
                style={{
                  backgroundColor: settings?.colors?.primary,
                  color: settings?.colors?.primary_text,
                }}
              >
                {sectionText(text, "buttonText", translations["see-all"] || "See All")}
                <span className="h-6 w-6 rounded-full bg-white text-black flex items-center justify-center">
                  <GoArrowUpRight />
                </span>
              </Link>
            ) : (
              <div
                className={cn(
                  " items-center pr-5 gap-2 flex",
                  isMobile && "pb-2 pr-0",
                )}
              >
                <button
                  type="button"
                  className="offer_custom_prev_b flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all duration-200 hover:border-black hover:bg-black hover:text-white"
                  aria-label="Previous flash sale products"
                >
                  <TfiAngleLeft className="text-sm" />
                </button>

                <button
                  type="button"
                  className="offer_custom_next_b flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all duration-200 hover:border-black hover:bg-black hover:text-white"
                  aria-label="Next flash sale products"
                >
                  <TfiAngleRight className="text-sm" />
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="md:p-5">
          <div className="relative">
            <Swiper
              modules={[Grid, Navigation]}
              slidesPerView={4}
              slidesPerGroup={2}
              grid={{
                rows: isMobile ? 2 : 1,
                fill: "row",
              }}
              breakpoints={{
                0: {
                  slidesPerView: 2,
                  spaceBetween: 6,
                },

                640: {
                  slidesPerView: 2,
                  spaceBetween: 6,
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
                prevEl: ".offer_custom_prev_b",
                nextEl: ".offer_custom_next_b",
              }}
              onBeforeInit={(swiper) => {
                if (typeof swiper.params.navigation === "object" && swiper.params.navigation) {
                  swiper.params.navigation.prevEl = ".offer_custom_prev_b";
                  swiper.params.navigation.nextEl = ".offer_custom_next_b";
                }
              }}
              className="product-section-initial-design"
              passiveListeners={true}
      touchStartPreventDefault={false}
            >
              {products?.map((product, i) => (
                <SwiperSlide key={i}>
                  <ProductCard
                    isFlashSale={true}
                    product={product}
                    className={isMobile ? "border shadow-none" : ""}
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

export default OfferSectionSlider;
