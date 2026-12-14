import type { FieldDef, SectionSchema, ThemeSchema } from "@/features/theme/types";
import { sharedSectionSchemas } from "@/themes/shared/sections/schemas";

/**
 * Editor metadata for the "basic" theme (ported from akaar-ecom-basic).
 * No React components here, so the admin can import it cheaply.
 * Components live in ./sections/index.tsx.
 */

const SORT_OPTIONS = [
  { value: "new", label: "Newest" },
  { value: "best_selling", label: "Best selling" },
  { value: "randomly", label: "Random" },
  { value: "low_high", label: "Price: low to high" },
  { value: "high_low", label: "Price: high to low" },
  { value: "stock_high_low", label: "Stock: high to low" },
];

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

/** Two-part heading ("Best" + "Selling") with an optional "See all" button. */
function productSection(
  type: string,
  name: string,
  description: string,
  accent: string,
  rest: string,
): SectionSchema {
  return {
    type,
    name,
    description,
    fields: [
      text("headingAccent", "Heading (colored part)", accent),
      text("heading", "Heading (rest)", rest),
      { type: "boolean", key: "showSeeAll", label: 'Show "See all" button', default: true },
      text("buttonText", "Button text", "See All Products"),
    ],
  };
}

const settings: FieldDef[] = [
  {
    type: "color",
    key: "primaryColor",
    label: "Primary color",
    default: "",
    help: "Leave empty to use the color set in AMS.",
  },
  {
    type: "color",
    key: "secondaryColor",
    label: "Secondary color",
    default: "",
    help: "Leave empty to use the color set in AMS.",
  },
  {
    type: "color",
    key: "headingColor",
    label: "Section heading color",
    default: "",
    help: "Leave empty to use the primary color.",
  },
  {
    type: "select",
    key: "defaultSort",
    label: "Default product sort",
    default: "new",
    options: SORT_OPTIONS,
  },
  { type: "boolean", key: "squareImages", label: "Square product images", default: false },
  {
    type: "boolean",
    key: "useGalleryImage",
    label: "Use the first gallery photo on product cards",
    default: true,
    help: "Off uses the product's thumbnail image.",
  },
  {
    type: "boolean",
    key: "infiniteScroll",
    label: "Infinite scroll on product lists",
    default: false,
    help: "Off shows page numbers instead.",
  },
  { type: "boolean", key: "headerTrackOrder", label: 'Show "Track order" in header', default: false },
  { type: "boolean", key: "headerButtons", label: "Show extra buttons in the top bar", default: false },
  {
    type: "url",
    key: "outletsLink",
    label: "Outlets link",
    default: "",
    help: "Leave empty to use the built-in outlets page.",
  },
  { type: "boolean", key: "showSslLogo", label: "Show SSLCommerz logo in footer", default: false },
  {
    type: "boolean",
    key: "gtmEnabled",
    label: "Enable Google Tag Manager",
    default: false,
    help: "Uses the GTM ID set in AMS.",
  },
];

const sections: SectionSchema[] = [
  {
    type: "hero",
    name: "Hero slider",
    description: "Slides from AMS. For your own slides, add a Slideshow section.",
    single: true,
    fields: [],
  },
  {
    type: "category-banners",
    name: "Category banners",
    description: "Banners from AMS",
    fields: [
      { type: "boolean", key: "twoColumns", label: "Two columns on mobile", default: false },
      text("buttonText", "Button text", "Shop Now"),
    ],
  },
  {
    type: "flash-sale",
    name: "Flash sale",
    description: "Products from AMS, shown only while a flash sale is running",
    fields: [text("buttonText", "Button text", "View Campaign")],
  },
  { type: "video", name: "Video banner", description: "Video set in AMS", fields: [] },
  productSection("best-selling", "Best selling", "Best-selling products from AMS", "Best", "Selling"),
  productSection("new-arrivals", "New collection", "Newest products from AMS", "New", "Collection"),
  productSection("featured", "Featured products", "Products marked as featured in AMS", "Featured", "Products"),
  {
    type: "category-products",
    name: "Products by category",
    description: "One row per home-page category set in AMS",
    fields: [text("buttonText", "Button text", "See All")],
  },
  {
    type: "newsletter",
    name: "Newsletter",
    description: "Email sign-up on a banner",
    fields: [
      { type: "image", key: "backgroundImage", label: "Background image", default: "", help: "Leave empty for the default banner." },
      text("title", "Heading", "(none)"),
      text("subtitle", "Text", "(none)", true),
      text("placeholder", "Email box placeholder", "Enter your email"),
      text("buttonText", "Button text", "Submit"),
    ],
  },
  {
    type: "quality-standards",
    name: "Quality standards",
    description: "Trust badges",
    fields: [
      text("title", "Heading", "Our quality standards"),
      text("subtitle", "Text above heading", "Our products have received multiple awards for their quality"),
    ],
  },
  ...sharedSectionSchemas,
];

export const basicThemeSchema: ThemeSchema = {
  key: "basic",
  name: "Basic",
  description: "Clean, all-purpose store for fashion, electronics and everyday products.",
  swatch: ["#f8fafc", "#2563eb"],
  settings,
  sections,
  defaultHome: [
    "hero",
    "category-banners",
    "flash-sale",
    "video",
    "best-selling",
    "new-arrivals",
    "featured",
    "category-products",
    "newsletter",
  ].map((type) => {
    const def = sections.find((s) => s.type === type)!;
    return {
      type,
      enabled: true,
      settings: Object.fromEntries(def.fields.map((f) => [f.key, f.default])),
    };
  }),
};
