import type { Product, ProductDetails as ProductDetailsType } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@glossyglow/config/site";
import { getCouponDiscount } from "@glossyglow/lib/checkout";
import { TbTag } from "react-icons/tb";
import ViewHTML from "@glossyglow/components/elements/ViewHTML";
import VideoPlayer from "@glossyglow/components/elements/VideoPlayer";
import SocialShare from "@glossyglow/components/elements/SocialShare";
import AllProducts from "@glossyglow/components/products/AllProducts";
import RelatedProducts from "./related-products";
import VisitedProducts from "./VisitedProducts";
import Tabs from "./tabs";
import { ProductInteractiveProvider } from "./ProductInteractiveContext";
import ProductViewSliderWrapper from "./ProductViewSliderWrapper";
import ProductPrice from "./ProductPrice";
import ProductBarcode from "./ProductBarcode";
import ProductVariants from "./ProductVariants";
import ProductCartActions from "./ProductCartActions";
import ProductSizeChart from "./ProductSizeChart";
import ProductTracking from "./ProductTracking";
import CouponCopyButton from "./CouponCopyButton";
import ProductPromotions from "./ProductPromotions";
import BuyProductsSection from "./BuyProductsSection";
import { getPromotionFlags } from "@glossyglow/config/promotions";

interface ProductDetailsProps {
  product: ProductDetailsType;
  settings: Settings;
  translations: Translations;
  relatedProducts: Product[];
}

const ProductDetails = ({
  product,
  settings,
  translations,
  relatedProducts,
}: ProductDetailsProps) => {
  const promotions = getPromotionFlags(settings);

  return (
    <>
      <ProductTracking product={product} settings={settings} />

      <ProductInteractiveProvider product={product}>
        <div className="relative product-details">
          {/* =========================================================
              MAIN PRODUCT LAYOUT
          ========================================================== */}
          <div
            className="
              grid
              grid-cols-1
              gap-6
              lg:grid-cols-[minmax(0,1fr)_300px]
              xl:grid-cols-[minmax(0,1fr)_340px]
              2xl:grid-cols-[minmax(0,1fr)_370px]
              lg:gap-4
            "
          >
            {/* =======================================================
                LEFT / MAIN CONTENT
            ======================================================== */}
            <div className="min-w-0">
              <div
                className="
                  grid
                  grid-cols-2
                  gap-6
                  lg:gap-4
                  xl:gap-5
                "
              >
                {/* ===================================================
                    PRODUCT IMAGE
                ==================================================== */}
                <div className="min-w-0 col-span-2 xl:col-span-1">
                  <div className="lg:sticky lg:top-32">
                    <ProductViewSliderWrapper product={product} />
                  </div>
                </div>

                {/* ===================================================
                    PRODUCT CONTENT
                ==================================================== */}
                <div className="min-w-0 col-span-2 xl:col-span-1">
                  <div className="product-content-wrap">
                    {/* Brand */}
                    {product?.brand?.brand_name && (
                      <Link href={`/brands?slug=${product.brand.brand_slug}`} className="text-sm font-bold text-primary capitalize mb-1 lg:mb-2">
                        {product.brand.brand_name}
                      </Link>
                    )}

                    {/* Product Name */}
                    <h1
                      className="
                        text-xl
                        sm:text-2xl
                        font-title
                        font-bold
                        text-slate-900
                        break-words
                      "
                    >
                      {product?.product_name}
                    </h1>

                    {/* =================================================
                        PRICE
                    ================================================== */}
                    <ProductPrice
                      initialNewPrice={product?.new_price}
                      initialOldPrice={product?.old_price}
                    />

                    {/* SKU */}
                    <div className="flex flex-wrap items-center gap-2 lg:py-3 font-title text-base lg:text-lg">
                      <span className="text-slate-900">SKU:</span>

                      <span className="break-all">{product?.sku}</span>
                    </div>

                    {/* Barcode */}
                    <ProductBarcode
                      initialBarcode={
                        product?.barcodes?.length === 1
                          ? product.barcodes[0]?.barcode
                          : null
                      }
                    />

                    {/* Short Description */}
                    <ViewHTML
                      htmlText={product?.product_short_description}
                      className="desc"
                    />

                    {/* =================================================
                        VARIANTS
                    ================================================== */}
                    <div className="px-0">
                      <ProductVariants
                        product={product}
                        translations={translations}
                      />
                    </div>

                    {/* =================================================
                        PROMOTIONS (price break, combo, buy x get y)
                    ================================================== */}
                    <ProductPromotions
                      product={product}
                      translations={translations}
                    />

                    {/* =================================================
                        COUPONS
                    ================================================== */}
                    {product?.coupons?.length ? (
                      <div className="mt-5 mb-6 lg:mb-8">
                        <p className="flex items-center gap-2 font-semibold font-title text-slate-900 mb-2">
                          {translations["best-offer"] || "সেরা অফার"}

                          <TbTag size={24} className="text-primary" />
                        </p>

                        <ul className="coupon-info">
                          <li className="relative text-slate-900 pl-4">
                            {translations["coupon-discount"] || "কুপন ডিসকাউন্ট"}:{" "}
                            <span className="font-semibold text-title text-secondary-700">
                              &#2547;
                              {getCouponDiscount(
                                product?.coupons[0],
                                product.new_price,
                              )}{" "}
                              {translations["off!"] || "ছাড়!"}
                            </span>
                          </li>

                          <li className="relative text-slate-900 pl-4 my-2 before:!top-3">
                            {translations["coupon-code"] || "কুপন কোড"}:{" "}
                            <span className="inline-flex items-center text-primary border border-dashed border-primary rounded px-2 py-1 ml-1">
                              {product.coupons[0].code}

                              <CouponCopyButton
                                code={product.coupons[0].code}
                              />
                            </span>
                          </li>

                          <li className="relative text-slate-900 pl-4 mb-3">
                            {translations["applicable"] || "প্রযোজ্য"}:{" "}
                            {siteConfig.currency.sign}
                            {product.coupons[0].max_discount}{" "}
                            {translations["amount-above-order"] ||
                              "উপরে অর্ডারে (শুধুমাত্র প্রথম কেনাকাটায়)"}
                          </li>
                        </ul>

                        <Link href="#" className="text-secondary-700 underline">
                          {translations["see-all-products-on-offer"] ||
                            "অফারের সকল প্রডাক্ট দেখুন"}
                        </Link>
                      </div>
                    ) : null}
                  </div>

                  {/* ===================================================
                      SIZE CHART
                  ==================================================== */}
                  <ProductSizeChart
                    product={product}
                    translations={translations}
                  />

                  {/* ===================================================
                      CART ACTIONS
                  ==================================================== */}
                  <ProductCartActions
                    product={product}
                    settings={settings}
                    translations={translations}
                  />

                  {/* Social Share */}
                  <SocialShare translations={translations} />

                  {/* ===================================================
                      PRODUCT DESCRIPTION / INCLUDED / VIDEO / CONTACT
                  ==================================================== */}
                  <div className="pt-3 lg:pt-4 pb-2 lg:pb-4">
                    {/* Included Products */}
                    {product.includedProducts?.length ? (
                      <div className="mt-4 lg:mt-5">
                        <p
                          className="
                            text-xl
                            lg:text-2xl
                            font-bold
                            font-title
                            text-slate-900
                            mb-4
                            capitalize
                          "
                        >
                          {translations["product-included"] || "Product Included"}
                          :
                        </p>

                        <Image
                          src={product.includedProducts[0]?.image}
                          alt={product.includedProducts[0]?.name || "Insta 360"}
                          width={628}
                          height={510}
                          className="
                            w-full
                            h-auto
                            min-h-[250px]
                            lg:h-[510px]
                            object-cover
                            rounded-lg
                          "
                        />
                      </div>
                    ) : null}

                    {/* Review Video */}
                    {product?.review_video && (
                      <div className="mt-4 lg:mt-5">
                        <p className="text-xl lg:text-2xl font-bold font-title text-slate-900">
                          {translations["review-video"] || "রিভিউ ভিডিও"}
                        </p>

                        <div className="mt-3">
                          <VideoPlayer
                            url={product?.review_video}
                            loop={true}
                            muted={true}
                            controls={true}
                            className="h-[12rem] sm:h-[18rem] md:h-[21.875rem]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ===================================================
                    TABS
                ==================================================== */}
                <div className="min-w-0 col-span-2">
                  <Tabs product={product} />

                  <div className="pt-8 lg:pt-14">
                    <h2 className="sec-title text-center mb-8">
                      {translations["similar-products"] || "Similar Products"}
                    </h2>
                    <div className="">
                      <AllProducts relatedProducts={relatedProducts} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* =======================================================
                RIGHT SIDEBAR
            ======================================================== */}
            <aside className="min-w-0 space-y-4">
              <RelatedProducts
                relatedProducts={relatedProducts}
                settings={settings}
                translations={translations}
              />

              <VisitedProducts
                visitedProductId={product?.id}
                settings={settings}
                translations={translations}
              />
            </aside>
          </div>
        </div>

        {/* =========================================================
            BUY X GET Y: BUY PRODUCTS SECTION
        ========================================================== */}
        {promotions.buyXGetY && product?.buy_x_get_y?.buy_products?.length ? (
          <BuyProductsSection
            buyProducts={product.buy_x_get_y.buy_products}
            promotionName={product.buy_x_get_y.promotion_name}
            buyQty={product.buy_x_get_y.buy_qty}
            currentSlug={product.slug}
            translations={translations}
          />
        ) : null}
      </ProductInteractiveProvider>
    </>
  );
};

export default ProductDetails;
