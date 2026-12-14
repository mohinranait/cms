import dynamic from "next/dynamic";
import { Suspense, type ReactNode } from "react";
import { Link } from "@/themes/shared/navigation";
import SubscriptionForm from "@basic/components/footer/SubscriptionForm";
import type { SectionInstance, SettingsValues } from "@/features/theme/types";
import type { SiteSettings, Translations } from "@basic/types";
import QualityStandard from "./home/quality_standards";
import type { SectionText } from "@/themes/shared/section-text";
import { renderSharedSection, type ThemeParts } from "@/themes/shared/sections";
import ProductCard from "@basic/components/cards/ProductCard";

const themeParts: ThemeParts = { ProductCard: ProductCard as ThemeParts["ProductCard"] };

const Intro = dynamic(() => import("./home/intro"), {
  loading: () => <div className="h-[400px] bg-gray-100 animate-pulse" />,
});
const FlashSale = dynamic(() => import("./home/FlashSale"));
const NewArrival = dynamic(() => import("./home/NewArrival"));
const VideoBanner = dynamic(() => import("./home/VideoBanner"));
const CategoryBanners = dynamic(() => import("./home/CategoryBanners"));
const HomeCategoryProducts = dynamic(() => import("./home/HomeCategoryProducts"));
const Featured = dynamic(() => import("./home/Featured"));
const BestSell = dynamic(() => import("./home/best-sale"));

export interface SectionContext {
  settings: SiteSettings;
  translations: Translations;
  /** Accent color of section headings */
  headingColor: string;
  /** Global theme settings */
  theme: SettingsValues;
}

type SectionRenderer = (section: SectionInstance, ctx: SectionContext) => ReactNode;

function str(v: unknown, fallback = "") {
  return typeof v === "string" && v.trim() ? v : fallback;
}

function Heading({ accent, rest, color }: { accent: string; rest: string; color: string }) {
  return (
    <h2 className="font-poppins text-center text-4xl md:text-5xl font-normal">
      <span className="inline-block font-poppins" style={{ color }}>
        {accent}
      </span>
      <span className="inline-block ml-2 px-2 font-poppins">{rest}</span>
    </h2>
  );
}

function SeeAll({ href, label, color }: { href: string; label: string; color: string }) {
  return (
    <div className="flex justify-center pt-4">
      <Link
        href={href}
        className="inline-block border rounded px-4 py-2 mt-2 font-semibold font-title transition-all duration-200 hover:opacity-80"
        style={{ borderColor: color }}
      >
        {label}
      </Link>
    </div>
  );
}

const renderers: Record<string, SectionRenderer> = {
  hero: (_s, { settings }) => (
    <section className="banner">
      <Suspense fallback={<div className="h-[400px] bg-gray-100" />}>
        <Intro settings={settings} />
      </Suspense>
    </section>
  ),

  "category-banners": (s, { settings }) => (
    <section className="banners py-14 bg-slate-50">
      <div className="container">
        <Suspense fallback={<div className="h-[200px] bg-gray-50 animate-pulse" />}>
          <CategoryBanners
            settings={settings}
            twoColumns={s.settings.twoColumns === true}
            text={s.settings as SectionText}
          />
        </Suspense>
      </div>
    </section>
  ),

  "flash-sale": (s) => (
    <section className="flash-sale mt-10">
      <div className="container">
        <Suspense fallback={<div className="h-[300px] bg-gray-50" />}>
          <FlashSale text={s.settings as SectionText} />
        </Suspense>
      </div>
    </section>
  ),

  video: () => (
    <section className="video-banner">
      <Suspense fallback={<div className="h-[400px] bg-black" />}>
        <VideoBanner />
      </Suspense>
    </section>
  ),

  "best-selling": (s, { translations, headingColor }) => (
    <section className="new-products bg-gray-50 py-14">
      <div className="container">
        <div className="text-center mb-10">
          <Heading
            accent={str(s.settings.headingAccent, translations["Best"] || "Best")}
            rest={str(s.settings.heading, translations["Selling"] || "Selling")}
            color={headingColor}
          />
        </div>
        <div className="sm:shadow-lg sm:bg-white rounded-xl sm:p-6">
          <Suspense fallback={<div className="h-[400px] animate-pulse" />}>
            <BestSell />
          </Suspense>
        </div>
        {s.settings.showSeeAll !== false && (
          <SeeAll
            href="/products?sort_type=best_selling"
            label={str(s.settings.buttonText, translations["see-all-products"] || "See All Products")}
            color={headingColor}
          />
        )}
      </div>
    </section>
  ),

  "new-arrivals": (s, { translations, headingColor }) => (
    <section className="new-products">
      <div className="container">
        <div className="py-10 pb-6 text-center">
          <Heading
            accent={str(s.settings.headingAccent, translations["New"] || "New")}
            rest={str(s.settings.heading, translations["Collection"] || "Collection")}
            color={headingColor}
          />
        </div>
        <Suspense fallback={<div className="h-[400px] bg-gray-50" />}>
          <NewArrival />
        </Suspense>
        {s.settings.showSeeAll !== false && (
          <SeeAll
            href="/products?sort_type=new"
            label={str(s.settings.buttonText, translations["see-all-products"] || "See All Products")}
            color={headingColor}
          />
        )}
      </div>
    </section>
  ),

  featured: (s, { translations, headingColor, theme }) => (
    <section className="new-products mt-4">
      <div className="container">
        <div className="py-10 pb-6 text-center">
          <Heading
            accent={str(s.settings.headingAccent, translations["Featured"] || "Featured")}
            rest={str(s.settings.heading, translations["Products"] || "Products")}
            color={headingColor}
          />
        </div>
        <Suspense fallback={<div className="h-[400px] bg-gray-50" />}>
          <Featured />
        </Suspense>
        {s.settings.showSeeAll !== false && (
          <SeeAll
            href={`/featured-products?sort_type=${str(theme.defaultSort, "new")}`}
            label={str(s.settings.buttonText, translations["see-all-products"] || "See All Products")}
            color={headingColor}
          />
        )}
      </div>
    </section>
  ),

  "category-products": (s) => (
    <section className="home-category-products mb-10">
      <Suspense fallback={<div className="h-[300px] bg-gray-50" />}>
        <HomeCategoryProducts text={s.settings as SectionText} />
      </Suspense>
    </section>
  ),

  newsletter: (s, { settings }) => (
    <section
      className="mt-4 pr-4 h-[120px] lg:h-[400px] bg-cover bg-center"
      style={{
        backgroundImage: `url('${
          str(s.settings.backgroundImage) || "/assets/images/banner/newsletter-banner-img.png"
        }')`,
      }}
    >
      <div className="flex h-full w-full justify-end items-center lg:pr-16">
        <div className="flex flex-col items-center gap-2">
          {str(s.settings.title) && (
            <h2 className="font-title text-2xl font-semibold lg:text-4xl">{str(s.settings.title)}</h2>
          )}
          {str(s.settings.subtitle) && (
            <p className="max-w-md text-center text-sm lg:text-base">{str(s.settings.subtitle)}</p>
          )}
          <SubscriptionForm settings={settings} text={s.settings as SectionText} />
        </div>
      </div>
    </section>
  ),

  "quality-standards": (s) => <QualityStandard text={s.settings as SectionText} />,
};

/**
 * Renders a page's sections in order. In preview mode each section is
 * wrapped so the theme editor can select it by clicking.
 */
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
          renderSharedSection(sec, { accent: c.settings?.colors?.primary || "#111111", accentText: c.settings?.colors?.primary_text }, themeParts));
      if (!preview) return <div key={s.id}>{render(s, ctx)}</div>;
      return (
        <div
          key={s.id}
          data-akaar-section={s.id}
          className={s.enabled ? undefined : "hidden"}
        >
          {render(s, ctx)}
        </div>
      );
    });
}
