"use client";
import { sectionText, type SectionText } from "@/themes/shared/section-text";

import type { Product } from "@glossyglow/types/product.type";
import type { PartialSettings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import ProductCard from "@glossyglow/components/cards/ProductCard";
import { TfiAngleRight, TfiAngleLeft } from "react-icons/tfi";
import { siteConfig } from "@glossyglow/config/site";
import Image from "next/image";
// import { useSelector } from "react-redux";
import { useMediaQuery } from "@glossyglow/hooks/useMediaQuery";
import { cn } from "@glossyglow/utils";
// import { useGetDynamicFetchingQuery } from "@glossyglow/store/api/productApi";
import Link from "next/link";
import { GoArrowUpRight } from "react-icons/go";

interface NewlyLunchProductsProps {
  products: Product[];
  settings?: PartialSettings;
  translations: Translations;
}

const NewlyLunchProducts = ({
  products,
  settings,
  translations,
  text,
}: NewlyLunchProductsProps & { text?: SectionText }) => {
  // const { data } = useGetDynamicFetchingQuery({
  //   api: `product-latest?per_page=20`,
  // });
  // const products = data?.data;
  const isMobile = useMediaQuery("(max-width: 768px)");
  // const { settings, translations } = useSelector((state) => state.common);

  return (
    <div className="container">
      <div
        className="  rounded-3xl"
        style={{
          backgroundColor: isMobile
            ? ""
            : `color-mix(in srgb, ${settings?.colors?.tertiary} 10%, transparent)`,
        }}
      >
        <div className="flex justify-between items-center">
          <div>
            <div
              className={cn(
                "md:bg-white md:min-h-[60px] pr-20 pl-4 pt-3 md:pt-0 md:pb-2  relative",
                isMobile && "pr-0 pl-0",
              )}
            >
              <span className="hidden md:block w-7 h-7 rounded-full bg-transparent absolute left-0 -bottom-7 shadow-[-9px_-9px_0px] shadow-white "></span>

              <Image
                src={"/shape.png"}
                className=" hidden md:block absolute h-full -right-20 w-20 "
                height={100}
                width={100}
                alt="Image"
              />
              <p className="font-title  text-lg md:text-2xl font-semibold">
                {sectionText(text, "title", "Newly Launch Products")}
              </p>
              <p className="text-sm text-gray-700 mb-1 ">
                New products are available in the shop.
              </p>
            </div>
          </div>
          <div
            className={cn(
              " items-center pr-5 gap-2 flex",
              isMobile && "pb-2 pr-0",
            )}
          >
            {isMobile ? (
              <Link
                href={"/products?sort_type=new"}
                className="flex whitespace-nowrap items-center gap-3 font-semibold text-sm rounded-3xl pl-4 py-1 pr-1"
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
                  className="new_custom_prev_b flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all duration-200 hover:border-black hover:bg-black hover:text-white"
                  aria-label="Previous products"
                >
                  <TfiAngleLeft className="text-sm" />
                </button>

                <button
                  type="button"
                  className="new_custom_next_b flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all duration-200 hover:border-black hover:bg-black hover:text-white"
                  aria-label="Next products"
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
                prevEl: ".new_custom_prev_b",
                nextEl: ".new_custom_next_b",
              }}
              onBeforeInit={(swiper) => {
                if (typeof swiper.params.navigation === "object" && swiper.params.navigation) {
                  swiper.params.navigation.prevEl = ".new_custom_prev_b";
                  swiper.params.navigation.nextEl = ".new_custom_next_b";
                }
              }}
              className="product-section-initial-design"
              passiveListeners={true}
              touchStartPreventDefault={false}
            >
              {products?.map((product, i) => (
                <SwiperSlide key={i}>
                  <ProductCard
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

export default NewlyLunchProducts;
