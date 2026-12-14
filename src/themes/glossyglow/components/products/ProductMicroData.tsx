import { getStorefront, themeSetting } from "@/themes/shared/store-config";
import React from "react";
import { siteConfig } from "@glossyglow/config/site";
import type { ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";

const ProductMicroData = async ({
  product,
  settings,
}: {
  product: ProductDetails;
  settings?: Settings | null;
}) => {
  const baseUrl = (await getStorefront()).siteUrl;
  const productUrl = `${baseUrl}/products/${product?.slug}`;
  const siteName = settings?.name || "Glossy Glow";
  const currency = siteConfig.currency.code || "BDT";

  const images = product?.photos?.length
    ? product.photos.map((p) => p.image).filter(Boolean)
    : product?.image
    ? [product.image]
    : [];

  const cleanDescription = (
    product?.meta_description ||
    product?.product_short_description?.replace(/<[^>]*>?/gm, "").trim() ||
    ""
  );

  // Dynamic price valid until: next year's end date
  const nextYear = new Date().getFullYear() + 1;
  const priceValidUntil = `${nextYear}-12-31`;

  const hasRating =
    Number(product?.average_rating) > 0 && Number(product?.total_rating) > 0;

  const productSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product?.product_name || "",
    image: images.length ? images : [""],
    description: cleanDescription,
    sku: product?.sku || "",
    mpn: product?.sku || undefined,
    brand: product?.brand?.brand_name
      ? {
          "@type": "Brand",
          name: product.brand.brand_name,
        }
      : undefined,
    category: product?.category?.category_name || undefined,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: currency,
      price: product?.new_price || "0.00",
      priceValidUntil: priceValidUntil,
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product?.stock_qty > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: siteName,
      },
    },
    ...(hasRating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: String(product.average_rating),
            reviewCount: String(product.total_rating),
          },
        }
      : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: baseUrl || "/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Products",
        item: `${baseUrl}/products`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product?.product_name || "Product",
        item: productUrl,
      },
    ],
  };

  return (
    <>
      <meta
        property="product:brand"
        content={product?.brand?.brand_name || "no-brand"}
      />
      {product?.category?.category_name ? (
        <meta
          property="product:category"
          content={product.category.category_name}
        />
      ) : null}
      <meta
        property="product:availability"
        content={product?.stock_qty > 0 ? "in stock" : "out of stock"}
      />
      <meta property="product:condition" content="new" />
      <meta property="product:price:amount" content={product?.new_price as unknown as string} />
      <meta property="product:price:currency" content={currency} />
      <meta property="product:retailer_item_id" content={product?.id as unknown as string} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: product?.header_script
            ? product.header_script
            : JSON.stringify(productSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
    </>
  );
};

export default ProductMicroData;
