/* eslint-disable @next/next/no-img-element -- AMS and uploaded images come from many hosts */
import type { ComponentType } from "react";
import NextLink from "next/link";
import { unstable_cache } from "next/cache";
import { db } from "@/prisma/db";
import { normalizeSlides } from "@/features/sliders/slides";
import { tenantTag } from "@/features/storefront/server/cache";
import type { BlockInstance, SectionInstance, SettingsValues } from "@/features/theme/types";
import { getStorefront } from "../store-config";
import { amsGet, listOf } from "../ams";
import { Collection, type CollectionLayout } from "./collection";
import { ContentButton, type ContentStyle } from "./content";
import { Slideshow } from "./slideshow";

/** Theme parts the custom section reuses, so products look like the rest of the store. */
export interface ThemeParts {
  ProductCard: ComponentType<{ product: never }>;
}

const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
const layoutOf = (v: unknown): CollectionLayout => (v === "slider" || v === "marquee" ? v : "grid");

const SPACING: Record<string, string> = { none: "py-0", small: "py-4", medium: "py-8", large: "py-14" };
const ALIGN: Record<string, string> = { left: "text-left", center: "text-center", right: "text-right" };
const JUSTIFY: Record<string, string> = { left: "justify-start", center: "justify-center", right: "justify-end" };

// ---- Data from AMS ------------------------------------------------------

type AmsProduct = { id?: number | string };
type AmsCategory = { id?: number | string; slug?: string; category_name?: string; image?: string; icon?: string };
type AmsBrand = { id?: number | string; brand_name?: string; title?: string; brand_image?: string; slug?: string };

function productsApi(s: SettingsValues): string | null {
  const limit = Math.min(30, Math.max(1, num(s.limit, 8)));
  const sort = encodeURIComponent(str(s.sort) || "new");
  switch (str(s.source)) {
    case "best_selling":
      return `product-bestsale?per_page=${limit}`;
    case "featured":
      return `featured-product?per_page=${limit}`;
    case "flash_sale":
      return `product-flash-sale?per_page=${limit}`;
    case "most_loved":
      return `most-loved-product?per_page=${limit}`;
    case "category": {
      const id = str(s.categoryId);
      return id ? `products?category_id=${encodeURIComponent(id)}&sort_type=${sort}&per_page=${limit}` : null;
    }
    case "all":
      return `products?sort_type=${sort}&per_page=${limit}`;
    default:
      return `product-latest?per_page=${limit}`;
  }
}

/** A slider from Admin → Sliders (cached with the store's data). */
function loadSlider(tenantId: string, id: string) {
  return unstable_cache(
    async () => {
      if (!/^[0-9a-f-]{36}$/.test(id)) return null;
      const row = await db.orm.public.Slider.where({ id, tenantId }).first();
      return row ? normalizeSlides(row.slides) : null;
    },
    ["store-slider", tenantId, id],
    { tags: [tenantTag(tenantId)], revalidate: 300 },
  )();
}

// ---- Widgets ------------------------------------------------------------

function HeadingWidget({ s }: { s: SettingsValues }) {
  const size = str(s.size);
  const titleClass =
    size === "small" ? "text-xl md:text-2xl" : size === "large" ? "text-3xl md:text-5xl" : "text-2xl md:text-4xl";
  return (
    <div className={`space-y-2 ${ALIGN[str(s.align)] ?? ALIGN.center}`}>
      {str(s.title) && (
        <h2 className={`font-title font-semibold ${titleClass}`} style={str(s.color) ? { color: str(s.color) } : undefined}>
          {str(s.title)}
        </h2>
      )}
      {str(s.subtitle) && <p className="whitespace-pre-line text-gray-600">{str(s.subtitle)}</p>}
    </div>
  );
}

async function ProductsWidget({ s, parts }: { s: SettingsValues; parts: ThemeParts }) {
  const api = productsApi(s);
  if (!api) return <EditorHint text="Choose a category for this products widget." />;
  const products = listOf<AmsProduct>(await amsGet(api)).slice(0, num(s.limit, 8));
  if (!products.length) return null;
  const Card = parts.ProductCard;
  return (
    <Collection
      layout={layoutOf(s.layout)}
      columnsDesktop={num(s.columnsDesktop, 4)}
      columnsMobile={num(s.columnsMobile, 2)}
      items={products.map((p, i) => ({ key: p.id ?? i, node: <Card product={p as never} /> }))}
    />
  );
}

async function CategoriesWidget({ s }: { s: SettingsValues }) {
  const api = str(s.source) === "all" ? "categories?no_child=1" : "popular-categories?no_child=1";
  const categories = listOf<AmsCategory>(await amsGet(api)).slice(0, num(s.limit, 8));
  if (!categories.length) return null;
  const round = str(s.shape) !== "square";
  return (
    <Collection
      layout={layoutOf(s.layout)}
      columnsDesktop={num(s.columnsDesktop, 6)}
      columnsMobile={num(s.columnsMobile, 3)}
      items={categories.map((c, i) => ({
        key: c.id ?? i,
        node: (
          <NextLink href={`/categories/${c.slug ?? ""}`} className="group flex flex-col items-center gap-2 text-center">
            <div className={`aspect-square w-full overflow-hidden bg-gray-100 ${round ? "rounded-full" : "rounded-lg"}`}>
              {(c.image || c.icon) && (
                <img
                  src={c.image || c.icon}
                  alt={c.category_name ?? ""}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </div>
            {s.showName !== false && <span className="line-clamp-2 text-sm font-medium">{c.category_name}</span>}
          </NextLink>
        ),
      }))}
    />
  );
}

async function BrandsWidget({ s }: { s: SettingsValues }) {
  const limit = Math.min(80, Math.max(1, num(s.limit, 12)));
  const brands = listOf<AmsBrand>(await amsGet(`brands?per_page=${limit}`)).slice(0, limit);
  if (!brands.length) return null;
  return (
    <Collection
      layout={layoutOf(s.layout === undefined ? "marquee" : s.layout)}
      columnsDesktop={num(s.columnsDesktop, 6)}
      columnsMobile={num(s.columnsMobile, 3)}
      items={brands.map((b, i) => {
        const name = b.brand_name || b.title || "";
        return {
          key: b.id ?? i,
          node: (
            <NextLink
              href={`/products?brand_ids=${b.id ?? ""}`}
              className="flex flex-col items-center gap-2 rounded-lg border bg-white p-3 text-center"
            >
              <div className="flex aspect-[3/2] w-full items-center justify-center">
                {b.brand_image ? (
                  <img src={b.brand_image} alt={name} loading="lazy" className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-sm font-semibold">{name}</span>
                )}
              </div>
              {s.showName === true && <span className="line-clamp-1 text-sm">{name}</span>}
            </NextLink>
          ),
        };
      })}
    />
  );
}

async function SliderWidget({ s, style }: { s: SettingsValues; style: ContentStyle }) {
  const id = str(s.sliderId);
  if (!id) return <EditorHint text="Choose a slider for this widget." />;
  const store = await getStorefront();
  const slides = await loadSlider(store.tenantId, id);
  if (!slides?.length) return <EditorHint text="This slider has no slides yet." />;
  const blocks: BlockInstance[] = slides.map((sl) => ({
    id: sl.id,
    type: "slide",
    settings: {
      image: sl.image,
      mobileImage: sl.mobileImage,
      heading: sl.title,
      text: sl.text,
      buttonText: sl.buttonText,
      buttonLink: sl.buttonLink,
      align: "center",
    },
  }));
  return (
    <Slideshow
      settings={{ autoplay: s.autoplay !== false, interval: num(s.interval, 5), height: str(s.height) || "medium" }}
      blocks={blocks}
      style={style}
    />
  );
}

function ButtonWidget({ s, style }: { s: SettingsValues; style: ContentStyle }) {
  const text = str(s.buttonText);
  if (!text.trim()) return null;
  const outline = str(s.style) === "outline";
  return (
    <div className={`flex ${JUSTIFY[str(s.align)] ?? JUSTIFY.center}`}>
      {outline ? (
        <NextLink
          href={str(s.buttonLink) || "#"}
          className="inline-block rounded-md border-2 px-6 py-2.5 text-sm font-semibold transition-opacity hover:opacity-80"
          style={{ borderColor: style.accent, color: style.accent }}
        >
          {text}
        </NextLink>
      ) : (
        <ContentButton text={text} link={str(s.buttonLink)} style={style} />
      )}
    </div>
  );
}

/** Shown only in the theme editor's preview, for widgets that still need setup. */
async function EditorHint({ text }: { text: string }) {
  const store = await getStorefront();
  if (!store.preview) return null;
  return <p className="rounded-md border border-dashed p-4 text-center text-sm text-gray-500">{text}</p>;
}

// ---- Section --------------------------------------------------------------

export async function CustomSection({
  section,
  style,
  parts,
}: {
  section: SectionInstance;
  style: ContentStyle;
  parts: ThemeParts;
}) {
  const s = section.settings;
  const blocks = section.blocks ?? [];
  const bg = str(s.background);

  return (
    <section className={SPACING[str(s.spacing)] ?? SPACING.medium} style={bg ? { backgroundColor: bg } : undefined}>
      <div className={s.fullWidth === true ? "w-full space-y-6" : "container space-y-6"}>
        {blocks.length === 0 && <EditorHint text="Add widgets to this section in the panel on the right." />}
        {blocks.map((b) => {
          switch (b.type) {
            case "heading":
              return <HeadingWidget key={b.id} s={b.settings} />;
            case "products":
              return <ProductsWidget key={b.id} s={b.settings} parts={parts} />;
            case "categories":
              return <CategoriesWidget key={b.id} s={b.settings} />;
            case "brands":
              return <BrandsWidget key={b.id} s={b.settings} />;
            case "slider":
              return <SliderWidget key={b.id} s={b.settings} style={style} />;
            case "button":
              return <ButtonWidget key={b.id} s={b.settings} style={style} />;
            default:
              return null;
          }
        })}
      </div>
    </section>
  );
}
