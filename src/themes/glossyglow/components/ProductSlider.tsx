"use client";

import type { Product } from "@glossyglow/types/product.type";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import ProductCard from "@glossyglow/components/cards/ProductCard";
//** Swiper Slider
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";
// ** Import Icons
import { TfiAngleRight, TfiAngleLeft } from "react-icons/tfi";
import { siteConfig } from "@glossyglow/config/site";

interface ProductSliderProps {
  products: Product[];
  sliderId?: string;
  isFlashSale?: boolean;
}

const ProductSlider = ({ products, sliderId = "slider", isFlashSale }: ProductSliderProps) => {
  return (
    <div className="relative">
      <Swiper
        modules={[Navigation]}
        slidesPerView={4}
        breakpoints={{
          0: {
            slidesPerView: 1,
          },
          540: {
            slidesPerView: 2,
          },
          768: {
            slidesPerView: 3,
          },
          1024: {
            slidesPerView: 4,
          },
        }}
        spaceBetween={20}
        loop={false}
        navigation={{
          prevEl: `.custom_prev_${sliderId}`,
          nextEl: `.custom_next_${sliderId}`,
        }}
        // centeredSlides={true}
      >
        {products?.map((product, i) => (
          <SwiperSlide key={i}>
            <ProductCard
              product={product}
              isFlashSale={isFlashSale}
            />
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="slider-arrow">
        <span
          className={`slider-btn slider-prev slick-arrow custom_prev_${sliderId}`}
        >
          <TfiAngleLeft />
        </span>
        <span
          className={`slider-btn slider-next slick-arrow custom_next_${sliderId}`}
        >
          <TfiAngleRight />
        </span>
      </div>
    </div>
  );
};

export default ProductSlider;
