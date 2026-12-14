import { getStorefront, themeSetting } from "@/themes/shared/store-config";
import type { ResolvingMetadata } from "next";
import type { ParamsProps } from "@glossyglow/types/api.type";
import type { Translations } from "@glossyglow/types/translation.type";
import type { Product, ProductDetails as ProductDetailsType } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { ApiResponse } from "@glossyglow/types/api.type";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchData, fetchDataWithStatus } from "@glossyglow/lib/fetch-data";
import { getSlicedText } from "@glossyglow/utils/format-text";
import ProductDetails from "./_components/ProductDetails";
import ProductMicroData from "@glossyglow/components/products/ProductMicroData";
import FallbackUI from "@glossyglow/components/elements/fallback-ui";

export async function generateMetadata(
  { params }: ParamsProps<{ locale: string; slug: string }>,
  parent: ResolvingMetadata,
) {
  const { slug, locale } = await params;

  if (!slug || slug === "null") return {};

  const parentMetaData = await parent;
  const productRes = await fetchData<ApiResponse<ProductDetailsType>>({
    api: `products/${slug}`,
    locale,
  });
  const product = productRes?.data;

  if (!product) return {};

  const siteName = parentMetaData?.applicationName || "Glossy Glow";
  const title = product?.meta_title || product?.product_name || "Product";

  const cleanDescription =
    product?.meta_description ||
    product?.product_short_description
      ?.replace(/<[^>]*>?/gm, "")
      .trim()
      .slice(0, 160) ||
    `${product?.product_name} a product of ${siteName}`;

  const baseUrl = (await getStorefront()).siteUrl;
  const canonicalUrl = `${baseUrl}/products/${slug}`;
  const images = product?.image
    ? [product.image]
    : product?.photos?.length
    ? [product.photos[0]?.image].filter((img): img is string => Boolean(img))
    : [];

  const keywords = product?.meta_keywords
    ? product.meta_keywords.split(",").map((k) => k.trim())
    : [
        product?.product_name,
        product?.brand?.brand_name,
        product?.category?.category_name,
        product?.sub_category?.category_name,
      ].filter((v): v is string => Boolean(v));

  return {
    title,
    description: cleanDescription,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title,
      description: cleanDescription,
      url: canonicalUrl,
      siteName,
      type: "website",
      locale: locale || "bn_BD",
      images: images.map((img) => ({
        url: img,
        width: 800,
        height: 800,
        alt: product?.product_name || title,
      })),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: cleanDescription,
      images,
    },
  };
}

const ProductView = async ({ params }: ParamsProps<{ locale: string; slug: string }>) => {
  const { slug, locale } = await params;

  if (!slug || slug === "null") return notFound();

  // ⚡ All APIs fetched in parallel with Promise.allSettled
  const [settingsRes, productRes, transRes] = await Promise.allSettled([
    fetchData<ApiResponse<Settings>>({ api: `info/basic`, locale }),
    fetchDataWithStatus<ApiResponse<ProductDetailsType>>({ api: `products/${slug}`, locale }),
    fetchData<ApiResponse<Translations>>({ api: "translations", locale }),
  ]);

  // --- Settings ---
  const settings =
    settingsRes.status === "fulfilled" ? settingsRes.value?.data || ({} as Settings) : null;

  // --- Product ---
  const productResult =
    productRes.status === "fulfilled" ? productRes.value : { data: null, status: 0 };

  if (productResult?.status === 404) {
    return notFound();
  }

  // --- Translations ---
  const translations: Translations | null =
    transRes.status === "fulfilled" ? transRes.value?.data || {} : null;

  const product = productResult?.data?.data;

  // ⚡ If any **required API** fails, show FallbackUI
  if (!settings || !translations || !product) {
    return (
      <FallbackUI message="Failed to load some data. Please try again later." />
    );
  }

  // Category Filter
  // const categoryIds = [
  //   product?.category?.id,
  //   product?.sub_category?.id,
  //   product?.child_category?.id,
  // ]
  //   .filter(Boolean) // This filters out falsy values like null or undefined
  //   .join(",");

  const getCategoryId = (product: ProductDetailsType) => {
    return (
      product?.child_category?.id ||
      product?.sub_category?.id ||
      product?.category?.id ||
      null
    );
  };


  const categoryId = getCategoryId(product);
  const relatedParams = new URLSearchParams({
    category_ids: categoryId ? String(categoryId) : "",
    per_page: "20",
  });
  const relatedApi = `products?${relatedParams.toString()}`;
  // console.log({ relatedApi });

  const getRelatedProducts = await fetchData<ApiResponse<Product[]>>({
    api: relatedApi,
    locale,
  });
  const relatedProducts = getRelatedProducts?.data || [];

  return (
    <>
      <ProductMicroData product={product} settings={settings} />
      <div className="container">
        <div className="breadcrumb breadcrumb-2 py-5">
          <div>
            <Link
              href={`/`}
              className="text-base text-slate-600 hover:text-secondary"
            >
              {translations["home"] || "Home"}
            </Link>
            <Link
              href={`/products`}
              className="text-base text-slate-600 hover:text-secondary"
            >
              {translations["products"] || "Products"}
            </Link>
            <Link
              href={`/products/${slug}`}
              className={`text-base text-slate-900 hover:text-secondary`}
            >
              {getSlicedText(product?.product_name, 50)}
            </Link>
          </div>
        </div>
      </div>
      <div className="container pb-10">
        <ProductDetails
          translations={translations}
          product={product}
          settings={settings}
          relatedProducts={relatedProducts}
        />
      </div>
    </>
  );
};

export default ProductView;
