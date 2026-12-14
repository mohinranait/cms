"use client";

import type { Slider } from "@glossyglow/types/slider.type";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, EffectFade } from "swiper/modules";
import Link from "next/link";

const IntroSlider = ({ sliders }: { sliders: Slider[] }) => {
  return (
    <Swiper
      modules={[Pagination, Autoplay, EffectFade]}
      slidesPerView={1}
      spaceBetween={0}
      loop
      pagination={{ clickable: true }}
      className="hero-slider"
      autoplay={{
        delay: 3000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      }}
      effect="fade"
      speed={1200}
      passiveListeners={true}
      touchStartPreventDefault={false}
    >
      {sliders?.map((slide, i) => (
        <SwiperSlide key={i}>
          <Link href={slide.url || "/"}>
            <div
              className={`relative single-hero-slider rounded-2xl overflow-hidden bg-top px-3 lg:px-12 md:py-10 text-center flex justify-center items-center h-[203px] md:h-[353px] lg:h-[400px] xl:h-[500px]`}
            >
              <Image
                src={
                  slide?.image ||
                  "/assets/images/banner/banner-1.png"
                }
                alt={
                  slide?.image_alt ||
                  slide?.title ||
                  `Slide ${i + 1}`
                }
                fill
                priority={i === 0}
                quality={70}
                // sizes="100vw"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 800px"
                className="object-cover object-center"
                placeholder="blur"
                blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNlZWVlZWUiLz48L3N2Zz4="
              />
            </div>
          </Link>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default IntroSlider;