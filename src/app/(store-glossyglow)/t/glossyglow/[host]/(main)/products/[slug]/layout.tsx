import type { ResolvingMetadata } from "next";
import type { ParamsProps } from "@glossyglow/types/api.type";
import type { ReactNode } from "react";
import type { ProductDetails } from "@glossyglow/types/product.type";
import type { ApiResponse } from "@glossyglow/types/api.type";
import { fetchData } from "@glossyglow/lib/fetch-data";

export const generateMetadata = async (
  { params }: ParamsProps<{ locale: string; slug: string }>,
  parent: ResolvingMetadata
) => {
  const { locale, slug } = await params;
  if (!slug || slug === "null") return {};

  const parentMetaData = await parent;

  const productRes = await fetchData<ApiResponse<ProductDetails>>({
    api: `products/${slug}`,
    locale,
  });
  const product = productRes?.data;

  if (!product) {
    return {};
  }

  return {
    title: `${product?.meta_title || product?.product_name}`,
    description:
      product?.meta_description ||
      `${product?.product_name} a product of ${parentMetaData.applicationName}`,
    openGraph: {
      title: product?.meta_title || product?.product_name,
      description:
        product?.meta_description ||
        `${product?.product_name} a product of ${parentMetaData.applicationName}`,
      url: `/products/${product?.slug}`,
      siteName: parentMetaData.applicationName ?? undefined,
      images: product?.image ? [product.image] : [],
      type: "website",
    },
    alternates: {
      canonical: `/products/${product?.slug}`,
    },
  };
};

export default async function ProductDetailsLayout({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}
