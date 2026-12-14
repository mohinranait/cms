"use client";
import type { ProductDetails, ProductPhoto } from "@glossyglow/types/product.type";
import type { StaticImageData } from "next/image";

/** A product photo, or only the "no image" placeholder when the product has no photos */
type ProductSlide = Omit<Partial<ProductPhoto>, "image"> & {
  image: string | StaticImageData;
};
import type { SwiperClass, SwiperRef } from "swiper/react";
import Image from "next/image";
import { useAppDispatch } from "@glossyglow/store/hooks";
import { forwardRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Thumbs, Pagination, Mousewheel, Navigation, Autoplay } from "swiper/modules";
import useWishList from "@glossyglow/hooks/useWishList";
import noImage from "@public/assets/images/no-image.png";
import ImageZoom from "./ImageZoom";
import dynamic from "next/dynamic";
const ProductZoomYetAnother = dynamic(() => import("./ProductZoomYetAnother"));
//** Swiper Slider
import "swiper/css";
// import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";

// ** Import Icon
import { HiOutlineHeart, HiPlayCircle } from "react-icons/hi2";
import HeartRedIcon from "@glossyglow/components/elements/svg/HeartRedIcon";
import { startVideoPlayer } from "@glossyglow/store/slices/commonSlice";
import { TfiAngleLeft, TfiAngleRight } from "react-icons/tfi";
import { cn } from "@glossyglow/utils";
import { useMediaQuery } from "@glossyglow/hooks/useMediaQuery";

interface ProductViewSliderProps {
  product: ProductDetails;
  selectedColor: string;
  isSquareImage?: boolean;
}

const ProductViewSlider = forwardRef<SwiperRef, ProductViewSliderProps>(
  ({ product, selectedColor, isSquareImage }, ref) => {
    const dispatch = useAppDispatch();
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);
    const [thumbsSwiper, setThumbsSwiper] = useState<SwiperClass | null>(null);
    const isMobile = useMediaQuery("(max-width: 768px)");
    // const isLg = useMediaQuery("(max-width: 992px)"); // checking for mobile
    const {
      handleAddToWishlist,
      handleWishListProductStatus,
      handleRemoveFromWishlist,
    } = useWishList(); //custom hook for reusing

    //setting default image if no image is provided
    let slides: ProductSlide[] = product?.photos?.length
      ? product?.photos
      : [
          {
            image: noImage,
          },
        ];
 
    //filtering slides based on selected color
    if (selectedColor) {
      const filteredSlides = slides.filter(
        (slide) => slide.color_name === selectedColor,
      );
      filteredSlides.length && (slides = filteredSlides);
    }

    let colorFlag = "";
    const isFirstItem = (colorName: string | null | undefined) => {
      if (colorFlag !== colorName) {
        colorFlag = colorName as string;
        return true;
      }
      return false;
    };


    const isInWishList = handleWishListProductStatus(product.id);

    const handleOpenZoom = (index: number) => {
      setOpen(true);
      setIndex(index);
    };

    return (
      <>
        {open && (
          <ProductZoomYetAnother
            open={open}
            setIndex={setIndex}
            index={index}
            setOpen={setOpen}
            images={slides}
          />
        )}
        <div className="space-y-3">
          <div className={cn("preview-slider aspect-square grid relative w-full")}>
            <Swiper
              ref={ref}
              className="product-preview-slider [&_.swiper-wrapper]:pb-3 lg:[&_.swiper-wrapper]:pb-0 lg:rounded-xl lg:border "
              thumbs={{
                swiper:
                  thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
              }}
              direction="horizontal"
              slidesPerView={1}
              // autoplay={{
              //   delay: 3000,
              //   disableOnInteraction: false,
              //   pauseOnMouseEnter: true,
              // }}
              // pagination={{
              //   clickable: true,
              //   dynamicMainBullets: 3,
              //   dynamicBullets: true,
              // }}
              navigation={{
                prevEl: `.custom_prev_product-preview`,
                nextEl: `.custom_next_product-preview`,
              }}
              breakpoints={{
                0: {
                  direction: "horizontal",
                  pagination: { clickable: true },
                },
                768: {
                  direction: "horizontal",
                  pagination: false,
                },
              }}
              modules={[Thumbs, Pagination, Navigation,Autoplay]}
            >
              {slides.map((slide, index) => (
                <SwiperSlide
                  key={index}
                  // className={cn(
                  //   isSquareImage
                  //     ? "!h-[98vw] lg:!h-[32.75rem] 2xl:!h-[41.1875rem]"
                  //     : "!h-[115vw] lg:!h-[35rem] xl:!h-[41.1875rem] md:!w-[32.75rem]",
                  // )}
                >
                  <div className="slider-imag h-full w-full">
                    {(isFirstItem(slide?.color_name) || index === 0) &&
                    slide?.video_link ? (
                      <>
                        <Image
                          src={slide?.image}
                          alt={slide?.alt || product?.product_name || "Product Image"}
                          width={524}
                          height={659}
                          className="object-contain h-full w-full"
                        />

                        <button
                          onClick={() =>
                            dispatch(
                              startVideoPlayer({
                                url: slide?.video_link as string,
                                playing: true,
                                title: product.product_name,
                                controls: true,
                              }),
                            )
                          }
                          className="z-20 vid-icon absolute inline-flex justify-center items-center top-1/2 left-1/2 w-[72px] h-[72px] rounded-full drop-shadow-[0_0px_60px_rgba(0,0,0,0.16)] translate-x-[-50%] translate-y-[-50%]"
                        >
                          <HiPlayCircle
                            size={60}
                            className="text-white hover:text-primary"
                          />
                        </button>
                      </>
                    ) : isMobile ? (
                      <Image
                        onClick={() => handleOpenZoom(index)}
                        src={slide?.image}
                        alt={slide?.alt || product?.product_name || "Product Image"}
                        width={524}
                        height={524}
                        className="object-contain h-full w-full cursor-zoom-in"
                      />
                    ) : (
                      <ImageZoom
                        image={slide?.image}
                        zoomImage={slide?.image}
                        isSquareImage={isSquareImage}
                        alt={slide?.alt || product?.product_name || "Product Image"}
                      />
                    )}
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
            <div className="slider-arrow md:hidden">
              <span
                className={`slider-btn slider-prev slick-arrow custom_prev_product-preview !left-1`}
              >
                <TfiAngleLeft />
              </span>
              <span
                className={`slider-btn slider-next slick-arrow custom_next_product-preview !right-1`}
              >
                <TfiAngleRight />
              </span>
            </div>
            {/* Wishlist  */}
            <div className="product-action top-2 md:top-4 right-2 lg:right-4 absolute z-10 ">
              <button
                aria-label="Add To Wishlist"
                className="inline-flex justify-center items-center bg-white w-8 h-8 rounded-lg"
                onClick={(e) =>
                  isInWishList
                    ? handleRemoveFromWishlist(product.id)
                    : handleAddToWishlist(product)
                }
              >
                {isInWishList ? (
                  <HeartRedIcon />
                ) : (
                  <>
                    <span className="text-slate-400">
                      <HiOutlineHeart />
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
          <div className=" hidden lg:block">
            <Swiper
              onSwiper={setThumbsSwiper}
              slidesPerView={6}
              spaceBetween={8}
              mousewheel={true}
              modules={[Thumbs, Mousewheel]}
              className="product-thumbs-slider"
            >
              {slides.map((slide, index) => (
                <SwiperSlide key={index} className="!w-auto">
                  <div className="slider-image cursor-pointer border border-slate-100 rounded-lg overflow-hidden">
                    <Image
                      src={slide?.image}
                      alt={slide?.alt || product?.product_name || "Product Image"}
                      width={100}
                      height={100}
                      className="h-20 w-20 object-cover cursor-pointer rounded-lg"
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </>
    );
  },
);

ProductViewSlider.displayName = "ProductViewSlider";

export default ProductViewSlider;
