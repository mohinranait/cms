"use client";
import type { BuyXGetYBuyProduct } from "@glossyglow/types/product.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HiArrowLongRight } from "react-icons/hi2";
import { AiFillGift } from "react-icons/ai";

interface BuyProductCardProps {
    item: BuyXGetYBuyProduct;
    isCurrent: boolean;
    translations?: Translations;
}

const BuyProductCard = ({ item, isCurrent, translations }: BuyProductCardProps) => {
    const [imgSrc, setImgSrc] = useState(item?.image || "/assets/images/no-image.png");

    return (<Link href={`/products/${item?.slug}`} className={`group relative bg-white rounded-xl border transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-lg ${isCurrent
            ? "border-primary ring-1 ring-primary/20"
            : "border-slate-200 hover:border-primary/50"}`}>
      <div className="relative aspect-square w-full overflow-hidden bg-slate-50">
        <Image src={imgSrc} alt={item?.product_name || "Product"} width={300} height={300} onError={() => setImgSrc("/assets/images/no-image.png")} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300 ease-in-out"/>

        {/* Badges */}
        <div className="absolute top-2 left-2 z-10">
          <span className="bg-purple-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
            <AiFillGift className="text-xs"/>
            <span>{translations?.["offer"] || "Offer"}</span>
          </span>
        </div>

        {isCurrent && (<div className="absolute top-2 right-2 z-10">
            <span className="bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
              {translations?.["now-viewing"] || "Viewing"}
            </span>
          </div>)}
      </div>

      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2">
        <h3 className="font-semibold text-slate-800 text-sm sm:text-base line-clamp-2 group-hover:text-primary transition-colors leading-snug" title={item?.product_name}>
          {item?.product_name}
        </h3>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-primary font-medium mt-auto">
          <span>{translations?.["view-details"] || "View Details"}</span>
          <HiArrowLongRight className="w-4 h-4 group-hover:translate-x-1 transition-transform"/>
        </div>
      </div>
    </Link>);
};

interface BuyProductsSectionProps {
    buyProducts?: BuyXGetYBuyProduct[];
    promotionName?: string;
    buyQty?: number | string;
    currentSlug?: string;
    translations?: Translations;
}

// Products that count toward the buy x get y offer of the product being viewed
const BuyProductsSection = ({ buyProducts = [], promotionName = "", buyQty = "", currentSlug = "", translations = {}, }: BuyProductsSectionProps) => {
    if (!Array.isArray(buyProducts) || buyProducts.length === 0) {
        return null;
    }

    return (<section id="buy-offer-products" className="mt-10 lg:mt-16 pt-8 lg:pt-12 border-t border-slate-200">
      <div className="text-center mb-6 lg:mb-8">
        <div className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 border border-purple-200 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
          <AiFillGift className="text-sm text-purple-600"/>
          <span>{translations?.["buy-x-get-y-offer"] || "Buy & Get Offer"}</span>
        </div>
        <h2 className="sec-title">
          {promotionName ||
            translations?.["offer-eligible-products"] ||
            "Offer Eligible Products"}
        </h2>
        {buyQty && (<p className="text-sm text-slate-500 mt-1">
            {translations?.["buy-offer-subtitle"] ||
                `Purchase any ${buyQty} of these items to get free products!`}
          </p>)}
      </div>

      <div className="products-wpr grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6 gap-3 lg:gap-5">
        {buyProducts.map((item, index) => (<BuyProductCard key={item?.id || index} item={item} isCurrent={item?.slug === currentSlug} translations={translations}/>))}
      </div>
    </section>);
};

export default BuyProductsSection;
