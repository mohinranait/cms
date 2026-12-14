import { Suspense, type ReactNode } from "react";
import type { SectionInstance } from "@/features/theme/types";
import type { Settings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import SubscriptionForm from "@glossyglow/components/footer/SubscriptionForm";
import { getPromotionFlags } from "@glossyglow/config/promotions";
import QualityStandard from "./home/quality_standards";
import type { SectionText } from "@/themes/shared/section-text";
import { renderSharedSection, type ThemeParts } from "@/themes/shared/sections";
import ProductCard from "@glossyglow/components/cards/ProductCard";

const themeParts: ThemeParts = { ProductCard: ProductCard as ThemeParts["ProductCard"] };
import MostLovedProductSection from "./home/MostLovedProductSection";
import BrandProducts from "./home/BrandProducts";
import BrandsSections from "./home/BrandsSection";
import UniverseSection from "./home/UniverseSection";
import NewlyLunchProductsSection from "./home/NewlyLunchProductsSection";
import YourProductTabs from "./home/YourProductTabs";
import LimitedTimesColumnsSection from "./home/LimitedTimesColumnsSection";
import HomeCategoryProducts from "./home/HomeCategoryProducts";
import OurOutlets from "./home/outlets";
import WatchingVideos from "./home/WatchingVideos";
import Intro from "./home/intro";
import OfferSection from "./home/OfferSection";
import PopularCategories from "./home/PopularCategories";
import BuyXGetY from "./home/BuyXGetY";
import PromotionProductsSection from "./home/PromotionProductsSection";
import OrderValueProducts from "./home/OrderValueProducts";
import OrderValueDiscountProducts from "./home/OrderValueDiscountProducts";

export interface SectionContext {
  settings: Settings;
  translations: Translations;
  headingColor: string;
}

type Renderer = (section: SectionInstance, ctx: SectionContext) => ReactNode;

const loading = <div className="h-[400px] bg-gray-100 animate-pulse" />;

function Promotions({ settings, translations, headingColor }: SectionContext) {
  const promotions = getPromotionFlags(settings);
  const seeAll = translations["see-all-products"] || "See All Products";
  return (
    <>
      {promotions.buyXGetY && (
        <section className="mt-10">
          <div className="container">
            <Suspense fallback={<div className="h-[300px] bg-gray-50" />}>
              <BuyXGetY
                headerColor={headingColor}
                primaryText={settings?.colors?.primary_text}
                translations={translations}
              />
            </Suspense>
          </div>
        </section>
      )}
      {promotions.flatDiscount ? (
        <Suspense fallback={loading}>
          <PromotionProductsSection
            api="product-flat-discount"
            title={translations["product-flat-discount"] || "Flat Discount"}
            headerColor={headingColor}
            seeAllLabel={seeAll}
          />
        </Suspense>
      ) : null}
      {promotions.buyXGetY && (
        <Suspense fallback={loading}>
          <PromotionProductsSection
            api="product-buy-x-get-y"
            title={translations["buy-x-get-y"] || "Buy more Get more"}
            headerColor={headingColor}
            seeAllLabel={seeAll}
          />
        </Suspense>
      )}
      {promotions.orderValueGift && (
        <Suspense fallback={loading}>
          <OrderValueProducts
            headerColor={headingColor}
            primaryText={settings?.colors?.primary_text}
            translations={translations}
          />
        </Suspense>
      )}
      {promotions.orderValueDiscount && (
        <Suspense fallback={loading}>
          <OrderValueDiscountProducts headerColor={headingColor} translations={translations} />
        </Suspense>
      )}
      {promotions.priceBreak && (
        <Suspense fallback={loading}>
          <PromotionProductsSection
            api="product-price-break"
            title={translations["bulk-purchase-deals"] || "Bulk Purchase Deals"}
            headerColor={headingColor}
            seeAllLabel={seeAll}
          />
        </Suspense>
      )}
    </>
  );
}

const renderers: Record<string, Renderer> = {
  hero: () => <Intro />,
  "popular-categories": (s) => (
    <section className="lg:pb-0 mt-6 lg:mt-10 relative">
      <div className="all-category py-4 md:py-0 lg:py-0">
        <div className="container">
          <PopularCategories text={s.settings as SectionText} />
        </div>
      </div>
    </section>
  ),
  offers: (s, { settings, translations }) => (
    <OfferSection settings={settings} translations={translations} text={s.settings as SectionText} />
  ),
  promotions: (_s, ctx) => <Promotions {...ctx} />,
  "most-loved": (s) => (
    <Suspense fallback={loading}>
      <MostLovedProductSection text={s.settings as SectionText} />
    </Suspense>
  ),
  "brand-products": () => (
    <Suspense fallback={loading}>
      <BrandProducts />
    </Suspense>
  ),
  brands: (s) => (
    <Suspense fallback={loading}>
      <BrandsSections text={s.settings as SectionText} />
    </Suspense>
  ),
  universe: () => (
    <Suspense fallback={loading}>
      <UniverseSection />
    </Suspense>
  ),
  "newly-launched": (s, { settings, translations }) => (
    <Suspense fallback={loading}>
      <NewlyLunchProductsSection settings={settings} translations={translations} text={s.settings as SectionText} />
    </Suspense>
  ),
  "product-tabs": (s) => (
    <Suspense fallback={loading}>
      <YourProductTabs text={s.settings as SectionText} />
    </Suspense>
  ),
  "limited-time": (s, { settings }) => (
    <Suspense fallback={loading}>
      <LimitedTimesColumnsSection settings={settings} text={s.settings as SectionText} />
    </Suspense>
  ),
  "category-products": () => (
    <Suspense fallback={loading}>
      <HomeCategoryProducts />
    </Suspense>
  ),
  videos: (s, { translations }) => (
    <Suspense fallback={loading}>
      <WatchingVideos translations={translations} text={s.settings as SectionText} />
    </Suspense>
  ),
  outlets: (s, { settings }) => (
    <Suspense fallback={loading}>
      <OurOutlets settings={settings} text={s.settings as SectionText} />
    </Suspense>
  ),
  newsletter: (s, { settings }) => (
    <section className="mt-4 px-2 bg-cover bg-center">
      <div className="flex h-full w-full justify-center items-center">
        <SubscriptionForm settings={settings} text={s.settings as SectionText} />
      </div>
    </section>
  ),
  "quality-standards": (s) => <QualityStandard text={s.settings as SectionText} />,
};

/** Renders the home page sections; wrapped for click-to-select in preview. */
export function Sections({
  sections,
  ctx,
  preview,
}: {
  sections: SectionInstance[];
  ctx: SectionContext;
  preview: boolean;
}) {
  return sections
    .filter((s) => s.enabled || preview)
    .map((s) => {
      const render =
        renderers[s.type] ??
        ((sec: SectionInstance, c: SectionContext) =>
          renderSharedSection(sec, {
            accent: c.settings?.colors?.primary || "#111111",
            accentText: c.settings?.colors?.primary_text,
          }, themeParts));
      if (!preview) return <div key={s.id}>{render(s, ctx)}</div>;
      return (
        <div key={s.id} data-akaar-section={s.id} className={s.enabled ? undefined : "hidden"}>
          {render(s, ctx)}
        </div>
      );
    });
}
