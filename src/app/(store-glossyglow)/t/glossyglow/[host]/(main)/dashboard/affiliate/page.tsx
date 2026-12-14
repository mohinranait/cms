"use client";
import { useStoreConfig, useThemeSetting } from "@/themes/shared/store-config-client";
import type { AffiliateProduct } from "@glossyglow/types/affiliate.type";
import type { SiteColors } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useAppSelector } from "@glossyglow/store/hooks";
import { toast } from "react-toastify";
import { HiOutlineSearch } from "react-icons/hi";
import { FiShare2, FiCheck } from "react-icons/fi";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

import {
  useGetAffiliateStatusQuery,
  useGetAffiliateProductsQuery,
} from "@glossyglow/store/api/affiliate";
import { useDebounce } from "@glossyglow/hooks/useDebounce";
import { siteConfig } from "@glossyglow/config/site";
import noImage from "@public/assets/images/no-image.png";
import ItemsListLoader from "@glossyglow/components/elements/loaders/ItemsListLoader";
import NoItems from "../_components/NoItems";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";
import {
  FacebookShareButton,
  WhatsappShareButton,
  TwitterShareButton,
  EmailShareButton,
  LinkedinShareButton,
} from "react-share";
import { FaFacebookF, FaTwitter, FaLinkedin } from "react-icons/fa";
import { BsWhatsapp } from "react-icons/bs";
import { MdOutlineEmail } from "react-icons/md";
import { IoCopy } from "react-icons/io5";

interface ProductRowProps {
  product: AffiliateProduct;
  referralCode?: string | null;
  colors?: Partial<SiteColors>;
  translations: Translations;
}

const ProductRow = ({ product, referralCode, colors, translations }: ProductRowProps) => {
  const [copied, setCopied] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const shareRef = useRef<HTMLDivElement | null>(null);

  const {
    id,
    product_name,
    image,
    slug,
    price,
    commission_amount_min,
    commission_amount_max,
    commission_value,
  } = product;

  const commissionLabel =
    commission_amount_min === commission_amount_max
      ? `${siteConfig.currency.shortForm}${commission_amount_max}`
      : `${siteConfig.currency.shortForm}${commission_amount_min} - ${siteConfig.currency.shortForm}${commission_amount_max}`;

  const baseUrl =
    useStoreConfig().siteUrl;
  const affiliateLink = referralCode
    ? `${baseUrl}/products/${slug}?ref=${referralCode}`
    : "";

  // Click outside hole share options bondho hoye jabe
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(event.target as Node)) {
        setShowShareOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCopy = () => {
    if (!referralCode) {
      toast.error(
        translations["no-referral-code"] ||
          "Referral code not found. Please refresh and try again.",
      );
      return;
    }

    navigator.clipboard
      .writeText(affiliateLink)
      .then(() => {
        setCopied(true);
        toast.success(translations["link-copied"] || "Link copied!");
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        toast.error(translations["copy-failed"] || "Failed to copy link");
      });
  };

  return (
    <div className="flex items-center gap-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
      <div className="h-16 w-16 shrink-0 rounded-lg overflow-hidden bg-slate-50">
        <Image
          src={image || noImage}
          alt={product_name}
          width={64}
          height={64}
          className="h-16 w-16 object-cover"
        />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-slate-900 truncate">{product_name}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm">
          <span className="text-slate-500">
            {translations["price"] || "Price"}:{" "}
            <span className="text-slate-800 font-medium">
              {siteConfig.currency.shortForm}
              {price}
            </span>
          </span>
          <span className="text-slate-500">
            {translations["commission"] || "Commission"}:{" "}
            <span className="font-medium" style={{ color: colors?.primary }}>
              {commissionLabel} ({commission_value}%)
            </span>
          </span>
        </div>
      </div>

      {/* Share button + dropdown */}
      <div className="relative" ref={shareRef}>
        <button
          onClick={() => setShowShareOptions((s) => !s)}
          className="shrink-0 flex items-center gap-2 text-sm px-4 py-2 rounded-lg border transition"
          style={{ borderColor: colors?.primary, color: colors?.primary }}
        >
          <FiShare2 />
          {translations["share"] || "Share"}
        </button>

        {showShareOptions && (
          <div className="absolute right-0 top-full mt-2 bg-white border border-slate-200 rounded-xl shadow-lg p-3 flex gap-2 z-20">
            <button
              onClick={handleCopy}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100"
              title="Copy link"
            >
              {copied ? <FiCheck className="text-green-600" /> : <IoCopy />}
            </button>
            <FacebookShareButton url={affiliateLink}>
              <div className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-50 hover:bg-blue-50">
                <FaFacebookF color="#3b5998" />
              </div>
            </FacebookShareButton>
            <WhatsappShareButton url={affiliateLink} title={product_name}>
              <div className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-50 hover:bg-green-50">
                <BsWhatsapp color="#25D366" />
              </div>
            </WhatsappShareButton>
            <TwitterShareButton url={affiliateLink} title={product_name}>
              <div className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-50 hover:bg-sky-50">
                <FaTwitter color="#00acee" />
              </div>
            </TwitterShareButton>
            <LinkedinShareButton url={affiliateLink}>
              <div className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-50 hover:bg-blue-50">
                <FaLinkedin color="#0e76a8" />
              </div>
            </LinkedinShareButton>
            <EmailShareButton url={affiliateLink} subject={product_name}>
              <div className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-50 hover:bg-red-50">
                <MdOutlineEmail color="#D44638" />
              </div>
            </EmailShareButton>
          </div>
        )}
      </div>
    </div>
  );
};

const AffiliateProducts = () => {
  const { translations, settings } = useAppSelector((state) => state.common);
  const colors = settings?.colors;

  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchTerm, 400);

  // reset to page 1 whenever search term changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { affiliate: isAffiliateOn } = usePromotionFlags();
  const { data: statusData } = useGetAffiliateStatusQuery(undefined, {
    skip: !isAffiliateOn,
  });
  const referralCode = statusData?.data?.referral_code;

  const { data, isLoading, isFetching } = useGetAffiliateProductsQuery(
    {
      page,
      search: debouncedSearch,
    },
    { skip: !isAffiliateOn },
  );

  const products = data?.data || [];
  const currentPage = data?.meta?.current_page || 1;
  const lastPage = data?.meta?.last_page || 1;
  const total = data?.meta?.total || 0;

  if (!isAffiliateOn) {
    return (
      <div className="md:px-10 px-3 pt-6 pb-8">
        <NoItems
          title={
            translations["affiliate-not-available"] ||
            "The affiliate program is not available right now."
          }
        />
      </div>
    );
  }

  return (
    <div className="md:px-10 px-3 pt-6 pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-slate-900 text-2xl font-bold font-title">
            {translations["affiliate-products"] || "Affiliate Products"}
          </h2>
          <p className="text-slate-500 mt-1">
            {translations["affiliate-products-description"] ||
              "Search products and share your affiliate link to earn commission."}
          </p>
        </div>

        {/* {referralCode && (
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm w-fit">
            <span className="text-sm text-slate-500">
              {translations["referral-code"] || "Referral Code"}:
            </span>
            <span className="font-bold font-mono text-slate-900">
              {referralCode}
            </span>
          </div>
        )} */}
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <HiOutlineSearch
          size={20}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={translations["search-products"] || "Search products..."}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-300"
        />
      </div>

      {/* Results */}
      {isLoading ? (
        <ItemsListLoader itemHeight={80} numItems={5} viewBoxWidth={900} />
      ) : products.length ? (
        <>
          <div
            className={`flex flex-col gap-3 ${isFetching ? "opacity-60" : ""}`}
          >
            {products.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                referralCode={referralCode}
                colors={colors}
                translations={translations}
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6">
            <p className="text-sm text-slate-500">
              {translations["page"] || "Page"} {currentPage} /{" "}
              {lastPage.toLocaleString()} — {total.toLocaleString()}{" "}
              {translations["products"] || "products"}
            </p>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex items-center gap-1 px-3 py-2 border border-slate-200 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
              >
                <HiChevronLeft />
                {translations["previous"] || "Previous"}
              </button>
              <button
                disabled={currentPage >= lastPage}
                onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                className="flex items-center gap-1 px-3 py-2 border border-slate-200 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
              >
                {translations["next"] || "Next"}
                <HiChevronRight />
              </button>
            </div>
          </div>
        </>
      ) : (
        <NoItems
          title={
            debouncedSearch
              ? translations["no-products-found"] || "No products found"
              : translations["no-products"] || "No products available"
          }
        />
      )}
    </div>
  );
};

export default AffiliateProducts;
