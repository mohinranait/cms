"use client";

import type { Slider } from "@glossyglow/types/slider.type";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
//** Swiper Slider
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";

interface OfferSliderProps {
  sliders: Slider[];
}

const OfferSlider = ({ sliders }: OfferSliderProps) => {
  return (
    <>
      <Swiper
        modules={[EffectFade, Autoplay]}
        // effect={"fade"}
        slidesPerView={3}
        breakpoints={{
          0: {
            slidesPerView: 1,
          },
          1024: {
            slidesPerView: 3,
          },
        }}
        spaceBetween={0}
        loop={true}
        // pagination={{ clickable: true }}
        className="mySwiper"
        autoplay={{ delay: 3000 }}
      >
        {sliders.map((slide, i) => (
          <SwiperSlide key={i}>
            <div className="item text-center lg:text-start">
              <h5 className="text-slate-700 font-bold">{slide.title}</h5>
              <p className="text-slate-600 text-sm">{slide.text}</p>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </>
  );
};

export default OfferSlider;
