


"use client";
import type { Outlet } from "@glossyglow/types/outlet.type";
import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
//** Swiper Slider
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";
import { Pagination, Autoplay, EffectFade } from "swiper/modules";
import OutletCard from "@/app/(store-glossyglow)/t/glossyglow/[host]/(main)/outlets/_components/OutletCard";

const ShowroomSlider = ({ outlets }: { outlets: Outlet[] }) => {
  return (
    <>
      <Swiper
        modules={[Pagination, Autoplay, EffectFade]}
        slidesPerView={1}
        spaceBetween={0}
        loop={true}
        pagination={{ clickable: true }}
        className="lg:!hidden"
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
      >
        {outlets?.map((outlet, i) => (
          <SwiperSlide key={i} className="pb-16">
            <OutletCard outlet={outlet} />
          </SwiperSlide>
        ))}
      </Swiper>
    </>
  );
};

export default ShowroomSlider;
