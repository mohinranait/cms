/* eslint-disable @next/next/no-img-element -- images come from AMS and uploads on many hosts */
import Link from "next/link";
import { bool, num, str } from "../../fields";
import { brands, categories, productsForWidget } from "../../server/ams";
import { getSlider } from "../../server/site";
import { Slider } from "../../client/collection";
import { EditorHint } from "../doc";
import { ProductCard } from "../product-card";
import { ButtonView, Collection } from "./basic";
import type { WidgetProps } from "./types";

function needsAms(ctx: WidgetProps["ctx"]) {
  const { ams } = ctx.site.store;
  return !ams.baseUrl || !ams.publicKey;
}

async function Products({ s, ctx }: WidgetProps) {
  if (needsAms(ctx)) return ctx.site.edit ? <EditorHint>Connect AMS (admin → AMS connection) to show products.</EditorHint> : null;
  const source = str(s.source, "new");
  if (source === "category" && !str(s.category)) return ctx.site.edit ? <EditorHint>Choose a category in the Products settings.</EditorHint> : null;
  if (source === "brand" && !str(s.brand)) return ctx.site.edit ? <EditorHint>Choose a brand in the Products settings.</EditorHint> : null;
  const products = await productsForWidget({ source, category: str(s.category), brand: str(s.brand), sort: str(s.sort), limit: num(s.limit, 8) });
  if (products.length === 0) return ctx.site.edit ? <EditorHint>No products found for this source.</EditorHint> : null;
  const items = products.map((p) => <ProductCard key={p.id} p={p} s={s} style={ctx.site.theme.productCard} currency={ctx.site.values.currencySymbol} />);
  return <Collection s={s} items={items} />;
}

async function Categories({ s, ctx }: WidgetProps) {
  if (needsAms(ctx)) return ctx.site.edit ? <EditorHint>Connect AMS to show categories.</EditorHint> : null;
  const list = (await categories(str(s.source) === "all" ? "all" : "popular")).slice(0, num(s.limit, 8));
  if (list.length === 0) return ctx.site.edit ? <EditorHint>No categories in AMS yet.</EditorHint> : null;
  const shape = str(s.shape, "theme") === "theme" ? ctx.site.theme.categoryShape : str(s.shape);
  const items = list.map((c) => (
    <Link key={c.id} href={`/category/${c.slug}`} className={`cat cat-${shape}`}>
      {bool(s.showImage, true) && <span className="cat-media">{c.image ? <img src={c.image} alt="" loading="lazy" /> : <span className="cat-initial">{c.name.slice(0, 1)}</span>}</span>}
      {bool(s.showName, true) && <span className="cat-name w-cat-name">{c.name}</span>}
    </Link>
  ));
  return <Collection s={s} items={items} />;
}

async function Brands({ s, ctx }: WidgetProps) {
  if (needsAms(ctx)) return ctx.site.edit ? <EditorHint>Connect AMS to show brands.</EditorHint> : null;
  const list = await brands(num(s.limit, 12));
  if (list.length === 0) return ctx.site.edit ? <EditorHint>No brands in AMS yet.</EditorHint> : null;
  const items = list.map((b) => (
    <Link key={b.id} href={`/shop?brand=${encodeURIComponent(b.id)}`} className={`brand ${bool(s.grayscale) ? "brand-gray" : ""}`} title={b.name}>
      {b.logo ? <img src={b.logo} alt={b.name} loading="lazy" /> : <span className="brand-text">{b.name}</span>}
      {bool(s.showName) && b.logo && <span className="brand-name">{b.name}</span>}
    </Link>
  ));
  return <Collection s={s} items={items} />;
}

async function Carousel({ s, ctx }: WidgetProps) {
  const id = str(s.slider);
  const slides = id ? await getSlider(id) : null;
  const visible = slides?.filter((s) => s.active) ?? [];
  if (!visible.length) return ctx.site.edit ? <EditorHint>{id ? "This slider has no slides yet." : "Choose a slider in the Carousel settings (create one under Sliders)."}</EditorHint> : null;
  const showText = bool(s.showText, true);
  const items = visible.map((slide) => {
    const key = slide.id;
    const image = (
      <picture>
        {slide.mobileImage && <source media="(max-width: 767px)" srcSet={slide.mobileImage} />}
        {slide.image ? <img src={slide.image} alt={slide.title} className="slide-img" style={{ objectPosition: slide.imagePosition }} /> : <span className="slide-noimg" />}
      </picture>
    );
    const hasText = showText && (slide.title || slide.text || slide.buttonText);
    return (
      <div className="slide" key={key} style={slide.bgColor ? { background: slide.bgColor } : undefined}>
        {!hasText && slide.buttonLink ? <Link href={slide.buttonLink} aria-label={slide.title || "Slide"}>{image}</Link> : image}
        {hasText && (
          <div className={`slide-content slide-${slide.align}`}>
            {slide.title && <h2 className="w-slide-title">{slide.title}</h2>}
            {slide.text && <p className="w-slide-text">{slide.text}</p>}
            {slide.buttonText && <ButtonView text={slide.buttonText} href={slide.buttonLink} s={{ variant: "solid", size: "lg" }} />}
          </div>
        )}
      </div>
    );
  });
  const cls = [`arrows-${str(s.arrowsPosition, "sides")}`, `dots-${str(s.dotsPosition, "bottom-center")}`, str(s.effect) === "fade" ? "fx-fade" : ""].join(" ");
  return (
    <Slider
      items={items}
      autoplay={bool(s.autoplay, true)}
      interval={num(s.interval, 5)}
      arrows={bool(s.arrows, true)}
      dots={bool(s.dots, true)}
      loop={bool(s.loop, true)}
      className={`carousel ${cls}`}
    />
  );
}

export const COMMERCE_RENDERERS = { products: Products, categories: Categories, brands: Brands, carousel: Carousel };
