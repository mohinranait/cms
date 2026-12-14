"use client";
import type { Banner } from "@glossyglow/types/banner.type";
import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
//** Swiper Slider
// import "swiper/css";
// import "swiper/css/pagination";
// import "swiper/css/navigation";
// import "swiper/css/autoplay";
// import "swiper/css/effect-fade";
import FeatureCategoryCard from "./FeatureCategoryCard";
import { Pagination, Autoplay, EffectFade } from "swiper/modules";
const FeatureCategorySlider = ({ cBanners }: { cBanners: Banner[] }) => {
  return (
    <Swiper
      modules={[Pagination, Autoplay, EffectFade]}
      slidesPerView={1}
      spaceBetween={0}
      loop={true}
      pagination={{ clickable: true }}
      className="md:!hidden"
      autoplay={{
        delay: 3000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      }}
      speed={1200}
      {...({
        lazy: {
          loadPrevNext: true,
          loadPrevNextAmount: 1,
        },
      } as Record<string, unknown>)}
      passiveListeners={true}
      touchStartPreventDefault={false}
    >
      {cBanners.map((item, i) => (
        <SwiperSlide key={i}>
          <FeatureCategoryCard item={item} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default FeatureCategorySlider;
