"use client";
import { useStoreConfig, useThemeSetting } from "@/themes/shared/store-config-client";
import type { Product } from "@glossyglow/types/product.type";

import Image from "next/image";
import { Link, useRouter } from "@/themes/shared/navigation";
import { useAppSelector } from "@glossyglow/store/hooks";
import React, { useEffect, useMemo, useState } from "react";
import Loader from "../elements/loaders/Loader";
import { getDiscountPercent, getSalePercent } from "@glossyglow/utils/percent";
import noImage from "@public/assets/images/no-image.png";

import {
  HiOutlineHeart,
  HiOutlineShoppingCart,
  HiHeart,
} from "react-icons/hi2";

import { siteConfig } from "@glossyglow/config/site";
import useWishList from "@glossyglow/hooks/useWishList";
import useHover from "@glossyglow/hooks/useHover";
import useCart from "@glossyglow/hooks/useCart";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";
import { cn } from "@glossyglow/utils";
import { FaStar } from "react-icons/fa";
import { getFractionFixed } from "@glossyglow/utils/format-number";
import { Rating } from "react-simple-star-rating";

import { motion } from "framer-motion";
interface ProductCardProps {
  product: Product;
  isFlashSale?: boolean;
  isSquareImage?: boolean;
  className?: string;
}

const ProductCard = ({
  product,
  isFlashSale,
  isSquareImage: squareProp,
  className = "",
}: ProductCardProps) => {
  const isSquareImage = useThemeSetting("squareImages", false) || squareProp;
  const useGalleryImage = useThemeSetting("useGalleryImage", false);
  const { settings, translations } = useAppSelector((state) => state.common);
  // const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState(false);
  const loading = !product || Object.keys(product).length === 0;

  const { isHovered: isHoveredElement1, bind: bindElement1 } = useHover();

  // =========================================================
  // PRODUCT DATA
  // =========================================================
  const {
    id,
    slug,
    image,
    image_alt,
    photos,
    product_name,
    new_price,
    old_price,
    stock_qty,
    average_rating,
    total_rating,
    total_sale_qty,
    created_at,
    hover_image,
  } = product || {};

  // =========================================================
  // CUSTOM HOOKS
  // =========================================================
  const { handleAddToCart } = useCart();
  const router = useRouter();
  // combo items are chosen on the details page
  const { comboProduct: isComboOn } = usePromotionFlags();
  const isCombo = isComboOn && (product?.combo_products?.length as number) > 0;

  const {
    handleAddToWishlist,
    handleWishListProductStatus,
    handleRemoveFromWishlist,
  } = useWishList();

  const displayRating = useMemo(() => {
    if (average_rating && Number(average_rating) > 0) {
      return Number(Number(average_rating).toFixed(1));
    }
    const seed = (Number(id) || 1) % 5;
    return Number((4.6 + seed * 0.08).toFixed(1));
  }, [id, average_rating]);

  // =========================================================
  // LOADING
  // =========================================================
  // useEffect(() => {
  //   if (Object.keys(product).length !== 0) {
  //     setLoading(false);
  //   }
  // }, [product]);

  // =========================================================
  // WISHLIST STATUS
  // =========================================================
  const isInWishlist = handleWishListProductStatus(id);

  // =========================================================
  // THUMBNAIL
  // =========================================================
  const rawThumbnail =
    useGalleryImage ? photos?.[0]?.image : image;
  const thumbnail =
    typeof rawThumbnail === "string"
      ? rawThumbnail.replace(/^http:\/\//i, "https://")
      : rawThumbnail;

  const cleanHoverImage =
    typeof hover_image === "string"
      ? hover_image.replace(/^http:\/\//i, "https://")
      : hover_image;

  const productImageAlt = image_alt || product_name || "Not Found";

  // =========================================================
  // HOVER IMAGE
  // =========================================================
  const hasHoverImage = Boolean(cleanHoverImage);
  const hasDiscount = old_price > new_price;
  const isStockOut = stock_qty === 0;

  return (
    <>
      {/* <h1 className="sr-only">Detail category</h1> */}

      {!loading ? (
        <div
          className={`relative product-card-wrap bg-white rounded-2xl shadow p-3 ${className}`}
        >
          {/* =====================================================
              PRODUCT IMAGE
          ====================================================== */}
          <div className="product-img-action-wrap relative @container">
            {isStockOut ? (
              <>
                <span
                  className="bg-[var(--color-secondary)] text-[var(--color-secondary-text)] absolute inline-flex gap-1 -top-3 -left-3 z-20 rounded-tl-2xl rounded-br-2xl py-1 px-4  items-center justify-center   text-white  font-bold leading-none"
                  // style={{
                  //   backgroundColor: settings?.colors?.secondary,
                  //   color: settings?.colors?.secondary_text,
                  // }}
                >
                  <span  className="text-[16px]" > {translations['sold-out'] || "Stock Out"}</span>
                </span>
              </>
            ) : (
              <>
                {hasDiscount && (
                  <span
                    className="bg-[var(--color-primary)] text-[var(--color-primary-text)] absolute inline-flex gap-1 -top-3 -left-3 z-20 rounded-tl-2xl rounded-br-2xl py-1 px-4  items-center justify-center   text-white  font-bold leading-none"
                    // style={{
                    //   backgroundColor: settings?.colors?.primary,
                    //   color: settings?.colors?.primary_text,
                    // }}
                  >
                    <span className="text-[16px]">
                      {getDiscountPercent(old_price, new_price)}%
                    </span>
                    <span>OFF</span>
                  </span>
                )}
              </>
            )}

            {/* =================================================
                NEW BADGE
            ================================================== */}
            {/* {getDaysSinceCreation(created_at) < 8 && (
              <div className="absolute top-2 right-2 z-20">
                <span
                  className="text-sm px-1 active:scale-90 rounded"
                  style={{
                    backgroundColor: settings?.colors?.primary,
                    color: settings?.colors?.secondary_text,
                  }}
                >
                  New
                </span>
              </div>
            )} */}

            {/* =================================================
                IMAGE WRAPPER
            ================================================== */}
            <div
              className={cn(
                "product-img rounded-xl overflow-hidden relative bg-gray-100",
                isSquareImage ? "aspect-[4/4]" : "aspect-[4/5]",
              )}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
            >
              <Link href="/products/[slug]" as={`/products/${slug}`}>
                {/* =================================================
                    DEFAULT / MAIN IMAGE
                ================================================== */}
                <motion.div
                  className="absolute inset-0"
                  animate={{
                    // =================================================
                    // WHEN HOVER IMAGE EXISTS
                    // Keep your existing behavior
                    // =================================================
                    opacity: hovered && hasHoverImage ? 0 : 1,

                    // =================================================
                    // WHEN 2 IMAGES:
                    // Existing slight scale
                    //
                    // WHEN 1 IMAGE:
                    // Smooth zoom animation
                    // =================================================
                    scale: hasHoverImage
                      ? hovered
                        ? 1.02
                        : 1
                      : hovered
                        ? 1.05
                        : 1,
                  }}
                  transition={{
                    // =================================================
                    // FADE
                    // =================================================
                    opacity: {
                      duration: 0.35,
                      ease: "easeInOut",
                    },

                    // =================================================
                    // SCALE
                    // =================================================
                    scale: {
                      duration: hasHoverImage ? 0.6 : 0.8,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  }}
                >
                  <Image
                    className="h-full w-full object-cover object-top rounded-xl"
                    src={thumbnail || noImage}
                    alt={productImageAlt}
                    width={400}
                    height={400}
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px"
                    placeholder="blur"
                    blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNmM2Y0ZjYiLz48L3N2Zz4="
                  />
                </motion.div>

                {/* =================================================
                    HOVER IMAGE
                    Only render when hover image exists
                ================================================== */}
                {hasHoverImage && (
                  <motion.div
                    className="absolute inset-0"
                    initial={{
                      opacity: 0,
                      scale: 1.04,
                    }}
                    animate={{
                      opacity: hovered ? 1 : 0,
                      scale: hovered ? 1 : 1.04,
                    }}
                    transition={{
                      opacity: {
                        duration: 0.4,
                        ease: "easeInOut",
                      },
                      scale: {
                        duration: 0.7,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    }}
                  >
                    <Image
                      className="h-full w-full object-cover object-top rounded-xl"
                      src={cleanHoverImage as string}
                      alt={product_name || "Not Found"}
                      width={400}
                      height={400}
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px"
                    />
                  </motion.div>
                )}

                {/* =================================================
                    SUBTLE HOVER OVERLAY
                    Only for products with hover image
                ================================================== */}
                <motion.div
                  className="absolute inset-0 bg-black pointer-events-none rounded-xl"
                  initial={{
                    opacity: 0,
                  }}
                  animate={{
                    opacity: hovered && hasHoverImage ? 0.02 : 0,
                  }}
                  transition={{
                    duration: 0.3,
                    ease: "easeOut",
                  }}
                />
              </Link>
            </div>
          </div>

          {/* =====================================================
              PRODUCT CONTENT
          ====================================================== */}
          <div className="product-content-wrap p-2 @container">
            {/* =================================================
                PRODUCT NAME
            ================================================== */}
            <h2 className="min-h-[48px]">
              <Link
                href={`/products/${slug}`}
                className="product-title block text-base leading-6 font-title font-semibold text-slate-900"
              >
                {product_name}
              </Link>
            </h2>

            {/* =================================================
                RATING
            ================================================== */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900">
                <Rating
                  initialValue={(getFractionFixed(displayRating) || 0) as number}
                  readonly
                  allowFraction
                  fillIcon={<FaStar className="h-4 w-4" />}
                  emptyIcon={<FaStar className="h-4 w-4 text-gray-300" />}
                />
              </span>

              <span className="block font-semibold text-slate-900">
                ({displayRating})
              </span>
            </div>

            {/* =================================================
                PRICE
            ================================================== */}
            <div className="product-price mb-3 flex flex-row font-title items-center gap-2">
              <span className="font-semibold">
                {siteConfig.currency.shortForm}
                {new_price}
              </span>

              {old_price > new_price ? (
                <div className="flex items-center gap-2">
                  <del className="old-price font-normal text-slate-400">
                    {siteConfig.currency.shortForm}
                    {old_price}
                  </del>

                  {/* <span className="absolute md:static bottom-28 left-2 z-20 discount-badge rounded text-red-500 px-1 ml-1">
                    {getDiscountPercent(old_price, new_price)}% OFF
                  </span> */}
                </div>
              ) : null}
            </div>

            {/* =====================================================
                FLASH SALE
            ====================================================== */}
            {isFlashSale && (
              <div className="product-flash-counter mb-2 mt-4">
                <div className="flex items-center gap-3">
                  <div className="w-full h-[8px] bg-[#FFF7CD] rounded">
                    <div
                      className="h-[8px] bg-[#FFC107] rounded"
                      style={{
                        width: `${getSalePercent(total_sale_qty, stock_qty)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex pt-0.5 justify-between text-gray-700 items-center">
                  <p>
                    Sold: <span className="text-black">{total_sale_qty}</span>
                  </p>

                  <p>
                    Available: <span className="text-black">{stock_qty}</span>
                  </p>
                </div>
              </div>
            )}

            {/* =====================================================
                PRODUCT ACTIONS
            ====================================================== */}
            <div className="product-actions flex justify-between items-center gap-1 sm:gap-2">
              {/* =================================================
                  WISHLIST
              ================================================== */}
              <div>
                <button
                  aria-label="Add To Wishlist"
                  className="
                    h-10 w-10
                    rounded-full
                    bg-gray-100
                    border
                    px-1
                    border-gray-40
                    transition-all
                    duration-300
                    ease-out
                    hover:scale-110
                    hover:shadow-md
                    active:scale-90
                  "
                  onClick={() =>
                    !isInWishlist
                      ? handleAddToWishlist(product)
                      : handleRemoveFromWishlist(id)
                  }
                >
                  {isInWishlist ? (
                    <HiHeart className="text-red-600" />
                  ) : (
                    <HiOutlineHeart className="text-gray-500" />
                  )}
                </button>
              </div>

              {/* =================================================
                  ADD TO CART
              ================================================== */}
              <button
                disabled={isStockOut}
                aria-label="Add To Cart"
                className="py-2 bg-[var(--color-primary)] text-[var(--color-primary-text)] hover:scale-105 transition-all inline-flex w-full justify-center items-center gap-1 p-1 px-3 text-sm font-semibold rounded-full"
                onClick={() => {
                  if (isCombo) {
                    router.push(`/products/${slug}`);
                    return;
                  }
                  handleAddToCart(product);
                }}
                {...bindElement1}
                // style={{
                //   backgroundColor: settings?.colors?.primary,
                //   color: settings?.colors?.primary_text,
                // }}
              >
                {" "}
                {isStockOut ? (
                  translations['sold-out'] || "Stock Out"
                ) : (
                  <>
                    {" "}
                    <HiOutlineShoppingCart
                      size={16}
                      className="active:scale-90 inline mx-0"
                    />
                    Add
                    <span className="hidden sm:block"> To Cart</span>{" "}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <Loader />
      )}
    </>
  );
};

export default ProductCard;
