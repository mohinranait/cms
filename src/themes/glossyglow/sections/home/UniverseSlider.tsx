"use client";
import type { Banner } from "@glossyglow/types/banner.type";
import type { PartialSettings } from "@glossyglow/types/settings.type";
import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, EffectFade } from "swiper/modules";
import UniverseCard from "./UniverseCard";
//** Swiper Slider
// import "swiper/css";
// import "swiper/css/pagination";
// import "swiper/css/navigation";
// import "swiper/css/autoplay";
// import "swiper/css/effect-fade";

interface UniverseSliderProps {
  banners: Banner[];
  settings?: PartialSettings;
}

const UniverseSlider = ({ banners, settings }: UniverseSliderProps) => {
  return (
    <div className=" lg:hidden container">
      <Swiper
        modules={[Pagination, Autoplay, EffectFade]}
        slidesPerView={1}
        spaceBetween={0}
        loop={true}
        pagination={{ clickable: true }}
        className=""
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
        {banners?.map((item, i) => (
          <SwiperSlide key={i}>
            <UniverseCard item={item} settings={settings} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default UniverseSlider;
