"use client";
import type { Category } from "@glossyglow/types/category.type";
import React from "react";
import { Autoplay, FreeMode,  Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import Link from "next/link";
import Image from "next/image";
import noImage from "@public/assets/images/no-image.png";
//** Swiper Slider
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";

const MobileProductCategories = ({ category }: { category: Category }) => {
  return (
    <div className="relative md:hidden container pt-6">
      {/* Slider */}
      <Swiper
        modules={[ Pagination, Autoplay, FreeMode]}
       
        slidesPerView={3}
        spaceBetween={10}
        freeMode={true}
        loop={true}
        speed={500}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        breakpoints={{
          0: {
            slidesPerView: 4,
            spaceBetween: 10,
          },

          640: {
            slidesPerView: 6,
            spaceBetween: 12,
          },
          1024: {
            slidesPerView: 8,
            spaceBetween: 16,
          },
        }}
        className=" !static"
      >
        {category?.child_categories?.map((category) => (
          <SwiperSlide key={category?.id}>
            <div className="mb-5 w-full lg:mb-10">
              {/* Image */}
              <Link
                href={`/categories/${category.slug}`}
                className="mx-auto flex aspect-square  items-center justify-center overflow-hidden rounded-full bg-slate-200 "
              >
                <Image
                  src={category?.image || noImage}
                  alt={category?.category_name || "Category"}
                  width={606}
                  height={606}
                  className="h-full w-full object-contain p-1 transition-transform duration-300 hover:scale-110"
                />
              </Link>

              {/* Name */}
              <Link
                href={`/categories/${category.slug}`}
                title={category?.category_name}
                className="mx-auto mt-3 block max-w-[110px] overflow-hidden text-center text-xs leading-5 sm:text-sm [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]"
              >
                {category?.category_name}
              </Link>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default MobileProductCategories;
