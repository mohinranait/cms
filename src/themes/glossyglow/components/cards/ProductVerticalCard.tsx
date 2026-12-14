"use client";

import type { Product } from "@glossyglow/types/product.type";
import Link from "next/link";
import Image from "next/image";
import React, { useMemo } from "react";
import {  getFractionFixed } from "@glossyglow/utils/format-number";
import noImage from "@public/assets/images/no-image.png";
// ** Import Icon
import { FaStar } from "react-icons/fa";
import { Rating } from "react-simple-star-rating";
import { HiOutlineShoppingCart } from "react-icons/hi2";
import useCart from "@glossyglow/hooks/useCart";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";
import { useRouter } from "@/themes/shared/navigation";
import { siteConfig } from "@glossyglow/config/site";
import { getDiscountPercent } from "@glossyglow/utils/percent";


const ProductVerticalCard = ({
  product,
  isHistory,
}: {
  product: Product;
  isHistory?: boolean;
}) => {
  const { handleAddToCart } = useCart();
  const router = useRouter();
  // combo items are chosen on the details page
  const { comboProduct: isComboOn } = usePromotionFlags();
  const isCombo = isComboOn && (product?.combo_products?.length as number) > 0;

  const {
    slug,
    image,
    image_alt,
    product_name,

    new_price,
    old_price,
  } = product;


    // Decorative rating between 4.5 and 5.0. Derived from the product id (not
    // Math.random) so the server and browser render the same value.
    const randomRating = useMemo(
      () => 4.5 + ((Number(product?.id) || 0) * 37 % 6) / 10,
      [product?.id]
    );

  return (
    <div className="bg-white p-3 rounded-xl grid grid-cols-4 gap-3">
      <div>
        <Link href={`/products/${slug}`}>
          <Image
            className="default-img aspect-square overflow-hidden  object-cover object-top  transition-transform duration-300 ease-in-out rounded-xl"
            src={image || noImage}
            alt={image_alt ||product_name || "Not Found"}
            width={100}
            height={100}
          />
        </Link>
      </div>
      <div className="col-span-3">
        <Link href={`/products/${slug}`}>
          <p>{product_name}</p>
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900">
            <Rating
              initialValue={(getFractionFixed(randomRating) || 0) as number}
              readonly
              allowFraction
              fillIcon={<FaStar className="h-3 w-3" />}
              emptyIcon={<FaStar className="h-3 w-3 text-gray-300" />}
            />
          </span>
          <span className="block text-sm font-semibold text-slate-900">
            {/* ({total_rating === 0 ? 0 : formatLongNumber(total_rating)}) */}
            ({randomRating})
          </span>
        </div>
        <div className="flex w-full justify-between items-center">
          <div className="product-price flex flex-row font-title items-center gap-2">
            <span className="font-semibold text-sm ">
              {siteConfig.currency.shortForm}
              {product.new_price}
            </span>
            {old_price > product.new_price ? (
              <div className="flex items-center gap-2">
                <del className="old-price text-sm  font-normal text-slate-400">
                  {siteConfig.currency.shortForm}
                  {old_price}
                </del>
                <span className="absolute text-sm md:static bottom-28 left-2 z-20 discount-badge rounded text-red-500 px-1 ml-1 ">
                  {getDiscountPercent(old_price, new_price)}% OFF
                </span>
              </div>
            ) : null}
          </div>
          <div>
            <button
              aria-label="Add To Cart"
              className="py-1 bg-[var(--color-primary)] text-[var(--color-primary-text)] inline-flex w-full justify-center items-center gap-1  p-1 px-3 text-sm font-semibold rounded-full "
              onClick={() => {
                  if (isCombo) {
                    router.push(`/products/${slug}`);
                    return;
                  }
                  handleAddToCart(product);
                }}
              // style={{
              //   backgroundColor: settings?.colors?.primary,
              //   color: settings?.colors?.primary_text,
              // }}
            >
              <HiOutlineShoppingCart
                size={16}
                className="active:scale-90 inline mx-0"
              />
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductVerticalCard;
