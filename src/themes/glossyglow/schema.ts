import type { FieldDef, SectionSchema, ThemeSchema } from "@/features/theme/types";
import { sharedSectionSchemas } from "@/themes/shared/sections/schemas";

/**
 * Editor metadata for the "Glossy Glow" theme (ported from akaar-ecom-glossyglow),
 * a beauty / cosmetics store design. Components live in ./sections/index.tsx.
 */

const SORT_OPTIONS = [
  { value: "new", label: "Newest" },
  { value: "best_selling", label: "Best selling" },
  { value: "randomly", label: "Random" },
  { value: "low_high", label: "Price: low to high" },
  { value: "high_low", label: "Price: high to low" },
];

const settings: FieldDef[] = [
  { type: "color", key: "primaryColor", label: "Primary color", default: "", help: "Leave empty to use the color set in AMS." },
  { type: "color", key: "secondaryColor", label: "Secondary color", default: "", help: "Leave empty to use the color set in AMS." },
  { type: "select", key: "defaultSort", label: "Default product sort", default: "new", options: SORT_OPTIONS },
  { type: "boolean", key: "squareImages", label: "Square product images", default: false },
  {
    type: "boolean",
    key: "useGalleryImage",
    label: "Use the first gallery photo on product cards",
    default: false,
    help: "Off uses the product's thumbnail image.",
  },
  { type: "boolean", key: "infiniteScroll", label: "Infinite scroll on product lists", default: false },
  { type: "boolean", key: "gtmEnabled", label: "Enable Google Tag Manager", default: false, help: "Uses the GTM ID set in AMS." },
  {
    type: "boolean",
    key: "gtmFbEvents",
    label: "Send Meta Pixel events through GTM",
    default: false,
    help: "Turns off the direct Meta Pixel and Conversions API calls.",
  },
];

function section(
  type: string,
  name: string,
  description: string,
  fields: FieldDef[] = [],
  single = false,
): SectionSchema {
  return { type, name, description, fields, single };
}

/** Text field whose empty value means "use the theme's default text". */
function text(key: string, label: string, placeholder: string, multiline = false): FieldDef {
  return {
    type: multiline ? "textarea" : "text",
    key,
    label,
    default: "",
    placeholder,
    help: "Leave empty for the default text.",
  };
}

const sections: SectionSchema[] = [
  section("hero", "Hero slider", "Slides and featured categories from AMS. For your own slides, add a Slideshow section.", [], true),
  section("popular-categories", "Popular categories", "Categories from AMS", [text("title", "Heading", "Shop By Categories")]),
  section("offers", "Flash sale offers", "Flash sale products from AMS (title comes from the campaign)", [
    text("subtitle", "Subheading", "Amazing Beauty Deals, Just for You"),
    text("buttonText", "Button text", "See All"),
  ]),
  section("promotions", "Promotions", "Buy X get Y, flat discount, order value offers and bulk deals from AMS (each shows only while active)", [], true),
  section("most-loved", "Most loved products", "Best-selling products from AMS", [text("title", "Heading", "Most Loved Products")]),
  section("brand-products", "Brand banners", "Banners from AMS"),
  section("brands", "Brands", "Brand logos from AMS", [text("title", "Heading", "Shop By Brands")]),
  section("universe", "Lifestyle banners", "Banners from AMS"),
  section("newly-launched", "Newly launched", "Newest products from AMS", [
    text("title", "Heading", "Newly Launch Products"),
    text("buttonText", "Button text", "See All"),
  ]),
  section("product-tabs", "Product tabs", "Tabbed category products from AMS", [text("title", "Heading", "Our Products")]),
  section("limited-time", "Limited time deals", "Deals from AMS", [
    text("buttonText", "Button text", "View All Products"),
    text("leftTitle", "First column heading", "Top Rate"),
    text("rightTitle", "Second column heading", "Top Items"),
  ]),
  section("category-products", "Products by category", "One row per home-page category set in AMS"),
  section("videos", "Videos", "Product videos from AMS", [
    text("title", "Heading", "Why Customers Keep Coming Back"),
    text("subtitle", "Subheading", "Real reviews, routines, tutorials, and favorite finds."),
  ]),
  section("outlets", "Our outlets", "Store locations from AMS", [
    text("title", "Heading", "Our Store Locations"),
    text("subtitle", "Subheading", "Visit. Explore. Shop with Confidence."),
  ]),
  section("newsletter", "Newsletter", "Email sign-up", [
    text("title", "Heading", "Subscribe to our newsletter"),
    text("subtitle", "Text", "Stay updated! Subscribe to our mailing list for news, updates, and exclusive offers.", true),
    text("buttonText", "Button text", "Subscribe"),
  ]),
  section("quality-standards", "Quality standards", "Trust badges", [
    text("title", "Heading", "Our quality standards"),
    text("subtitle", "Text above heading", "Our products have received multiple awards for their quality"),
  ]),
  ...sharedSectionSchemas,
];

export const glossyglowThemeSchema: ThemeSchema = {
  key: "glossyglow",
  name: "Glossy Glow",
  description: "Soft, image-led design made for beauty and cosmetics brands, with promotion and brand sections.",
  swatch: ["#fdf2f8", "#db2777"],
  settings,
  sections,
  defaultHome: [
    "hero",
    "popular-categories",
    "offers",
    "promotions",
    "most-loved",
    "brand-products",
    "brands",
    "universe",
    "newly-launched",
    "product-tabs",
    "limited-time",
    "category-products",
    "videos",
    "outlets",
    "newsletter",
  ].map((type) => {
    const def = sections.find((s) => s.type === type)!;
    return { type, enabled: true, settings: Object.fromEntries(def.fields.map((f) => [f.key, f.default])) };
  }),
};
