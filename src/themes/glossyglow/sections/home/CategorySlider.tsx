"use client";
import { sectionText, type SectionText } from "@/themes/shared/section-text";
import type { Category } from "@glossyglow/types/category.type";
import { Link } from "@/themes/shared/navigation";
import Image from "next/image";
import { Autoplay, FreeMode, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { TfiAngleRight, TfiAngleLeft } from "react-icons/tfi";
//** Swiper Slider
// import "swiper/css";
// import "swiper/css/pagination";
// import "swiper/css/navigation";
// import "swiper/css/autoplay";
// import "swiper/css/effect-fade";

import noImage from "@public/assets/images/no-image.png";

const CategorySlider = ({ categoryList, text }: { categoryList: Category[]; text?: SectionText }) => {
  // console.log({categoryList})
  return (
    <div className="relative">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="font-title text-2xl font-semibold">
            {sectionText(text, "title", "Shop By Categories")}
          </p>

          {/* <p className="mt-1 text-sm text-gray-500">
            Up to 70% discount for limited time
          </p> */}
        </div>

        {/* Navigation */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            className="category-prev flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all duration-200 hover:border-black hover:bg-black hover:text-white"
            aria-label="Previous category"
          >
            <TfiAngleLeft className="text-sm" />
          </button>

          <button
            type="button"
            className="category-next flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-all duration-200 hover:border-black hover:bg-black hover:text-white"
            aria-label="Next category"
          >
            <TfiAngleRight className="text-sm" />
          </button>
        </div>
      </div>

      {/* Slider */}
      <Swiper
        modules={[Navigation, Autoplay, FreeMode]}
        navigation={{
          prevEl: ".category-prev",
          nextEl: ".category-next",
        }}
        slidesPerView={3}
        slidesPerGroup={1}
        spaceBetween={10}
        freeMode={true}
        loop={true}
        speed={500}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        breakpoints={{
          // Mobile: 3 items
          0: {
            slidesPerView: 4,
            spaceBetween: 10,
          },

          // Tablet / Small device: 6 items
          640: {
            slidesPerView: 6,
            spaceBetween: 12,
          },

          // Large device: 8 items
          1024: {
            slidesPerView: 8,
            spaceBetween: 16,
          },
        }}
        className="category-slider !static"
        passiveListeners={true}
      touchStartPreventDefault={false}
      >
        {categoryList?.map((category) => {
          const altText = category?.image_alt || category?.category_name || "Category";
          return (
          <SwiperSlide key={category?.id}>
            <div className="mb-5 max-w-xs lg:mb-10">
              {/* Image */}
              <Link
               prefetch={true}
                href={`/categories/${category.slug}`}
                className="mx-auto flex aspect-square  items-center justify-center overflow-hidden rounded-full bg-slate-200 "
              >
                <Image
                  src={category?.image || noImage}
                  alt={altText}
                  width={150}
                  height={150}
                  sizes="(max-width: 640px) 90px, 150px"
                  className="h-full w-full object-contain p-1 transition-transform duration-300 hover:scale-110"
                />
              </Link>

              {/* Name */}
              <Link
               prefetch={true}
                href={`/categories/${category.slug}`}
                title={category?.category_name}
                className="mx-auto mt-3 block max-w-[110px] overflow-hidden text-center text-xs leading-5 sm:text-sm [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]"
              >
                {category?.category_name}
              </Link>
            </div>
          </SwiperSlide>
        )
        })}
      </Swiper>
    </div>
  );
};

export default CategorySlider;
