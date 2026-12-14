"use client";

import React from "react";
import { siteConfig } from "@glossyglow/config/site";
import { getDiscountPercent } from "@glossyglow/utils/percent";
import { useProductInteractive } from "./ProductInteractiveContext";

interface ProductPriceProps {
  initialNewPrice?: number;
  initialOldPrice?: number;
}

export default function ProductPrice({
  initialNewPrice = 0,
  initialOldPrice = 0,
}: ProductPriceProps) {
  const context = useProductInteractive();
  const newPrice = context.newPrice !== undefined ? context.newPrice : initialNewPrice;
  const oldPrice = context.oldPrice !== undefined ? context.oldPrice : initialOldPrice;

  return (
    <div
      className="
        product-price
        flex
        flex-wrap
        items-center
        gap-3
        lg:gap-4
        lg:border-b
        border-slate-200
        py-3
        lg:py-5
      "
    >
      <span
        className="
          text-2xl
          lg:text-3xl/[48px]
          font-bold
          font-title
          text-slate-900
        "
      >
        {siteConfig.currency.sign} {newPrice || "0.00"}
      </span>

      {oldPrice > newPrice ? (
        <>
          <del
            className="
              old-price
              text-base
              lg:text-lg/[24px]
              font-normal
              text-slate-400
            "
          >
            {siteConfig.currency.sign}{" "}
            {oldPrice ? oldPrice : "0.00"}
          </del>

          <span
            className="
              discount
              inline-block
              text-sm
              lg:text-base/[22px]
              font-semibold
              font-title
              text-white
              bg-red-500
              rounded-md
              py-1
              px-2
            "
          >
            {getDiscountPercent(oldPrice, newPrice)}% OFF
          </span>
        </>
      ) : null}

      {(context.comboProductPrice ?? 0) > 0 && (
        <p className="basis-full line-through text-slate-500">
          Regular Price: {siteConfig.currency.sign}
          {context.comboProductPrice}
        </p>
      )}
    </div>
  );
}
