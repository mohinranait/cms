/**
 * Widget registry (metadata only, no rendering): what each widget is called,
 * where it is offered and which settings it has. Renderers live in
 * builder/render/widgets. Add a widget: define it here and add its renderer.
 */
import {
  AlignJustify,
  Award,
  Box,
  CircleUser,
  Columns3,
  CreditCard,
  FileText,
  GalleryHorizontal,
  Heading,
  Image as ImageIcon,
  LayoutGrid,
  ListCollapse,
  Mail,
  Menu,
  Minus,
  MousePointerClick,
  PackageCheck,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Tags,
  Type,
  UserRound,
  Video,
  type LucideIcon,
} from "lucide-react";
import { ALIGN_OPTIONS, boxFields, px, raw, typographyFields, type FieldDef } from "../fields";
import type { PageKind } from "../types";
import { collectionFields, productCardFields } from "./card-fields";

export type WidgetCategory = "basic" | "media" | "commerce" | "site" | "page";

export const WIDGET_CATEGORIES: Record<WidgetCategory, string> = {
  basic: "Basic",
  media: "Media",
  commerce: "Shop",
  site: "Header & footer",
  page: "Page content",
};

export type WidgetDef = {
  type: string;
  name: string;
  icon: LucideIcon;
  category: WidgetCategory;
  description: string;
  /** Content and style fields (the Advanced box fields are added to every widget) */
  fields: FieldDef[];
  /** Only offered on these pages (page widgets like the checkout form) */
  pageKinds?: PageKind[];
  /** Can't be deleted or duplicated (the main content of a built-in page) */
  locked?: boolean;
};

const ALIGN_JUSTIFY: FieldDef = {
  key: "align",
  label: "Alignment",
  type: "align",
  tab: "content",
  default: "left",
  options: ALIGN_OPTIONS,
  responsive: true,
  css: { property: "--align", format: (v) => (v === "center" ? "center" : v === "right" ? "flex-end" : v === "left" ? "flex-start" : null) },
};

const linkFields = (group = "Link"): FieldDef[] => [
  { key: "link", label: "Link", type: "link", tab: "content", group, default: "" },
  { key: "newTab", label: "Open in a new tab", type: "toggle", tab: "content", group, default: false },
];

const buttonStyleFields = (selector: string, group = "Button"): FieldDef[] => [
  {
    key: "variant",
    label: "Style",
    type: "select",
    tab: "style",
    group,
    default: "solid",
    options: [
      { value: "solid", label: "Filled" },
      { value: "outline", label: "Outline" },
      { value: "link", label: "Text link" },
    ],
  },
  {
    key: "size",
    label: "Size",
    type: "select",
    tab: "style",
    group,
    default: "md",
    options: [
      { value: "sm", label: "Small" },
      { value: "md", label: "Medium" },
      { value: "lg", label: "Large" },
    ],
  },
  { key: "fullWidth", label: "Full width", type: "toggle", tab: "style", group, default: false, responsive: true, css: { property: "width", selector, format: (v) => (v === true ? "100%" : v === false ? "auto" : null) } },
  { key: "btnBg", label: "Background", type: "color", tab: "style", group: "Colors", default: "", css: { property: "--btn-bg", selector } },
  { key: "btnColor", label: "Text color", type: "color", tab: "style", group: "Colors", default: "", css: { property: "--btn-color", selector } },
  { key: "btnBorder", label: "Border color", type: "color", tab: "style", group: "Colors", default: "", css: { property: "--btn-border", selector } },
  { key: "btnHoverBg", label: "Hover background", type: "color", tab: "style", group: "Colors", default: "", css: { property: "--btn-hover-bg", selector } },
  { key: "btnHoverColor", label: "Hover text color", type: "color", tab: "style", group: "Colors", default: "", css: { property: "--btn-hover-color", selector } },
  { key: "btnRadius", label: "Radius", type: "number", tab: "style", group: "Shape", default: null, min: 0, max: 100, unit: "px", css: { property: "border-radius", selector, format: px } },
  { key: "btnPadding", label: "Padding", type: "spacing", tab: "style", group: "Shape", default: null, responsive: true, css: { property: "padding", selector } },
  ...typographyFields("btn", selector, { group: "Text", align: false }),
];


const PRODUCT_SOURCES = [
  { value: "all", label: "All products" },
  { value: "new", label: "New arrivals" },
  { value: "best_selling", label: "Best selling" },
  { value: "featured", label: "Featured" },
  { value: "flash_sale", label: "Flash sale" },
  { value: "most_loved", label: "Most loved" },
  { value: "category", label: "From a category" },
  { value: "brand", label: "From a brand" },
];

const SORTS = [
  { value: "new", label: "Newest" },
  { value: "best_selling", label: "Best selling" },
  { value: "low_high", label: "Price: low to high" },
  { value: "high_low", label: "Price: high to low" },
  { value: "randomly", label: "Random" },
];

const formFieldItem: FieldDef[] = [
  { key: "label", label: "Label", type: "text", tab: "content", default: "", max: 80 },
  { key: "placeholder", label: "Placeholder", type: "text", tab: "content", default: "", max: 120 },
  { key: "required", label: "Required", type: "toggle", tab: "content", default: false },
  { key: "enabled", label: "Show", type: "toggle", tab: "content", default: true },
  {
    key: "width",
    label: "Width",
    type: "select",
    tab: "content",
    default: "full",
    options: [
      { value: "full", label: "Full" },
      { value: "half", label: "Half" },
    ],
  },
];

export const WIDGETS: WidgetDef[] = [
  // ---- Basic --------------------------------------------------------------
  {
    type: "heading",
    name: "Heading",
    icon: Heading,
    category: "basic",
    description: "A title",
    fields: [
      { key: "text", label: "Text", type: "text", tab: "content", default: "Your heading", multiline: true, max: 300 },
      {
        key: "tag",
        label: "HTML tag",
        type: "select",
        tab: "content",
        default: "h2",
        options: ["h1", "h2", "h3", "h4", "h5", "h6", "p"].map((t) => ({ value: t, label: t.toUpperCase() })),
      },
      ...linkFields(),
      ...typographyFields("text", " .w-el", { size: 32 }),
    ],
  },
  {
    type: "text",
    name: "Text",
    icon: Type,
    category: "basic",
    description: "Paragraphs of text",
    fields: [
      { key: "text", label: "Text", type: "text", tab: "content", default: "Write something here. Line breaks are kept.", multiline: true, max: 5000 },
      ...typographyFields("text", " .w-el", { size: null }),
    ],
  },
  {
    type: "button",
    name: "Button",
    icon: MousePointerClick,
    category: "basic",
    description: "A button with a link",
    fields: [
      { key: "text", label: "Text", type: "text", tab: "content", default: "Shop now", max: 80 },
      { key: "link", label: "Link", type: "link", tab: "content", default: "/shop" },
      { key: "newTab", label: "Open in a new tab", type: "toggle", tab: "content", default: false },
      ALIGN_JUSTIFY,
      ...buttonStyleFields(" .w-btn"),
    ],
  },
  {
    type: "image",
    name: "Image",
    icon: ImageIcon,
    category: "media",
    description: "A picture, optionally linked",
    fields: [
      { key: "src", label: "Image", type: "image", tab: "content", default: "" },
      { key: "alt", label: "Alt text", type: "text", tab: "content", default: "", max: 200, help: "Describes the image for screen readers and SEO." },
      ...linkFields(),
      ALIGN_JUSTIFY,
      { key: "width", label: "Width", type: "number", tab: "style", group: "Size", default: 100, min: 5, max: 100, unit: "%", responsive: true, css: { property: "width", selector: " .w-img", format: (v) => (typeof v === "number" ? `${v}%` : null) } },
      { key: "maxWidth", label: "Max width", type: "number", tab: "style", group: "Size", default: null, min: 16, max: 2400, unit: "px", responsive: true, css: { property: "max-width", selector: " .w-img", format: px } },
      {
        key: "ratio",
        label: "Shape",
        type: "select",
        tab: "style",
        group: "Size",
        default: "auto",
        options: [
          { value: "auto", label: "Original" },
          { value: "1/1", label: "Square" },
          { value: "4/3", label: "4:3" },
          { value: "16/9", label: "16:9" },
          { value: "3/4", label: "3:4" },
          { value: "21/9", label: "21:9" },
        ],
        css: { property: "aspect-ratio", selector: " .w-img", format: (v) => (typeof v === "string" && v !== "auto" ? v : null) },
      },
      {
        key: "fit",
        label: "Fit",
        type: "select",
        tab: "style",
        group: "Size",
        default: "cover",
        options: [
          { value: "cover", label: "Fill (crop)" },
          { value: "contain", label: "Fit inside" },
        ],
        css: { property: "object-fit", selector: " .w-img", format: raw },
      },
      { key: "imgRadius", label: "Image radius", type: "number", tab: "style", group: "Size", default: null, min: 0, max: 400, unit: "px", css: { property: "border-radius", selector: " .w-img", format: px } },
    ],
  },
  {
    type: "spacer",
    name: "Spacer",
    icon: AlignJustify,
    category: "basic",
    description: "Empty space",
    fields: [{ key: "height", label: "Height", type: "number", tab: "content", default: 40, min: 0, max: 600, unit: "px", responsive: true, css: { property: "height", format: px } }],
  },
  {
    type: "divider",
    name: "Divider",
    icon: Minus,
    category: "basic",
    description: "A horizontal line",
    fields: [
      {
        key: "style",
        label: "Line style",
        type: "select",
        tab: "style",
        default: "solid",
        options: [
          { value: "solid", label: "Solid" },
          { value: "dashed", label: "Dashed" },
          { value: "dotted", label: "Dotted" },
        ],
        css: { property: "border-top-style", selector: " .w-el", format: raw },
      },
      { key: "weight", label: "Thickness", type: "number", tab: "style", default: 1, min: 1, max: 20, unit: "px", css: { property: "border-top-width", selector: " .w-el", format: px } },
      { key: "color", label: "Color", type: "color", tab: "style", default: "", css: { property: "border-top-color", selector: " .w-el" } },
      { key: "lineWidth", label: "Width", type: "number", tab: "style", default: 100, min: 5, max: 100, unit: "%", responsive: true, css: { property: "width", selector: " .w-el", format: (v) => (typeof v === "number" ? `${v}%` : null) } },
      ALIGN_JUSTIFY,
    ],
  },
  {
    type: "video",
    name: "Video",
    icon: Video,
    category: "media",
    description: "YouTube, Vimeo or a video file",
    fields: [
      { key: "url", label: "Video URL", type: "link", tab: "content", default: "", help: "A YouTube or Vimeo link, or a link to an .mp4 file." },
      { key: "poster", label: "Cover image (mp4 only)", type: "image", tab: "content", default: "" },
      {
        key: "ratio",
        label: "Shape",
        type: "select",
        tab: "content",
        default: "16/9",
        options: [
          { value: "16/9", label: "16:9" },
          { value: "4/3", label: "4:3" },
          { value: "1/1", label: "Square" },
          { value: "9/16", label: "Vertical (9:16)" },
        ],
        css: { property: "aspect-ratio", selector: " .w-el", format: raw },
      },
      { key: "autoplay", label: "Autoplay (muted)", type: "toggle", tab: "content", default: false },
      { key: "loop", label: "Loop", type: "toggle", tab: "content", default: false },
      { key: "controls", label: "Show controls", type: "toggle", tab: "content", default: true },
    ],
  },
  {
    type: "cards",
    name: "Cards",
    icon: LayoutGrid,
    category: "basic",
    description: "Image, title and text cards",
    fields: [
      {
        key: "items",
        label: "Cards",
        type: "repeater",
        tab: "content",
        itemLabel: "title",
        max: 24,
        default: [
          { image: "", title: "Free delivery", text: "On orders over 2000 Tk.", buttonText: "", link: "" },
          { image: "", title: "Easy returns", text: "7 days to change your mind.", buttonText: "", link: "" },
          { image: "", title: "Secure payment", text: "Cards, bKash and cash on delivery.", buttonText: "", link: "" },
        ],
        fields: [
          { key: "image", label: "Image", type: "image", tab: "content", default: "" },
          { key: "title", label: "Title", type: "text", tab: "content", default: "Card title", max: 120 },
          { key: "text", label: "Text", type: "text", tab: "content", default: "", multiline: true, max: 1000 },
          { key: "buttonText", label: "Button text", type: "text", tab: "content", default: "", max: 40 },
          { key: "link", label: "Link", type: "link", tab: "content", default: "" },
        ],
      },
      ...collectionFields({ columns: 3, layouts: ["grid", "slider"] }),
      {
        key: "textAlign",
        label: "Text alignment",
        type: "align",
        tab: "style",
        group: "Card",
        default: "center",
        options: ALIGN_OPTIONS,
        css: { property: "text-align", selector: " .w-card" , format: raw },
      },
      { key: "cardBg", label: "Card background", type: "color", tab: "style", group: "Card", default: "", css: { property: "background-color", selector: " .w-card" } },
      { key: "cardPadding", label: "Card padding", type: "number", tab: "style", group: "Card", default: 20, min: 0, max: 80, unit: "px", responsive: true, css: { property: "padding", selector: " .w-card", format: px } },
      { key: "cardRadius", label: "Card radius", type: "number", tab: "style", group: "Card", default: 12, min: 0, max: 60, unit: "px", css: { property: "border-radius", selector: " .w-card", format: px } },
      { key: "cardBorder", label: "Card border color", type: "color", tab: "style", group: "Card", default: "", css: [{ property: "border", selector: " .w-card", format: (v) => (typeof v === "string" && v ? `1px solid ${v}` : null) }] },
      {
        key: "imageRatio",
        label: "Image shape",
        type: "select",
        tab: "style",
        group: "Card",
        default: "auto",
        options: [
          { value: "auto", label: "Original" },
          { value: "1/1", label: "Square" },
          { value: "4/3", label: "4:3" },
          { value: "16/9", label: "16:9" },
        ],
        css: { property: "aspect-ratio", selector: " .w-card-img", format: (v) => (typeof v === "string" && v !== "auto" ? v : null) },
      },
      ...typographyFields("title", " .w-card-title", { group: "Title", align: false, size: 18 }),
      ...typographyFields("body", " .w-card-text", { group: "Text", align: false }),
    ],
  },
  {
    type: "accordion",
    name: "Accordion",
    icon: ListCollapse,
    category: "basic",
    description: "Questions and answers that open and close",
    fields: [
      {
        key: "items",
        label: "Items",
        type: "repeater",
        tab: "content",
        itemLabel: "title",
        max: 50,
        default: [
          { title: "How long does delivery take?", content: "Inside Dhaka 1–2 days, outside Dhaka 3–5 days." },
          { title: "Can I return a product?", content: "Yes, within 7 days if it is unused." },
        ],
        fields: [
          { key: "title", label: "Title", type: "text", tab: "content", default: "Question", max: 200 },
          { key: "content", label: "Content", type: "text", tab: "content", default: "", multiline: true, max: 4000 },
        ],
      },
      { key: "firstOpen", label: "First item open", type: "toggle", tab: "content", default: true },
      {
        key: "icon",
        label: "Icon",
        type: "select",
        tab: "content",
        default: "chevron",
        options: [
          { value: "chevron", label: "Arrow" },
          { value: "plus", label: "Plus / minus" },
        ],
      },
      { key: "itemBg", label: "Item background", type: "color", tab: "style", group: "Items", default: "", css: { property: "background-color", selector: " .w-acc-item" } },
      { key: "itemBorder", label: "Divider color", type: "color", tab: "style", group: "Items", default: "", css: { property: "border-color", selector: " .w-acc-item" } },
      { key: "itemGap", label: "Space between items", type: "number", tab: "style", group: "Items", default: 0, min: 0, max: 40, unit: "px", css: { property: "gap", selector: " .w-acc", format: px } },
      ...typographyFields("title", " .w-acc-title", { group: "Title", align: false, size: 16 }),
      ...typographyFields("body", " .w-acc-body", { group: "Content", align: false }),
    ],
  },
  {
    type: "newsletter",
    name: "Newsletter",
    icon: Mail,
    category: "basic",
    description: "Email signup (saved in AMS)",
    fields: [
      { key: "placeholder", label: "Placeholder", type: "text", tab: "content", default: "Your email address", max: 80 },
      { key: "buttonText", label: "Button text", type: "text", tab: "content", default: "Subscribe", max: 40 },
      { key: "successText", label: "Success message", type: "text", tab: "content", default: "Thanks for subscribing!", max: 200 },
      ...buttonStyleFields(" .w-btn"),
    ],
  },

  // ---- Shop (data from AMS) -------------------------------------------------
  {
    type: "carousel",
    name: "Carousel",
    icon: GalleryHorizontal,
    category: "media",
    description: "A slider from Sliders",
    fields: [
      { key: "slider", label: "Slider", type: "reference", resource: "slider", tab: "content", default: "", placeholder: "Choose a slider", help: "Create sliders under Sliders in the admin menu." },
      { key: "height", label: "Height", type: "number", tab: "content", group: "Size", default: 480, min: 120, max: 1200, unit: "px", responsive: true, css: { property: "--slide-h", format: px } },
      { key: "perView", label: "Slides visible", type: "number", tab: "content", group: "Size", default: 1, min: 1, max: 6, step: 1, responsive: true, css: { property: "--per-view", format: raw } },
      { key: "gap", label: "Gap between slides", type: "number", tab: "content", group: "Size", default: 0, min: 0, max: 60, unit: "px", css: { property: "--gap", format: px } },
      { key: "autoplay", label: "Autoplay", type: "toggle", tab: "content", group: "Behaviour", default: true },
      { key: "interval", label: "Change every (seconds)", type: "number", tab: "content", group: "Behaviour", default: 5, min: 1, max: 30, step: 0.5, showIf: { key: "autoplay", equals: true } },
      { key: "pauseOnHover", label: "Pause on hover", type: "toggle", tab: "content", group: "Behaviour", default: true, showIf: { key: "autoplay", equals: true } },
      { key: "loop", label: "Loop", type: "toggle", tab: "content", group: "Behaviour", default: true },
      {
        key: "effect",
        label: "Transition",
        type: "select",
        tab: "content",
        group: "Behaviour",
        default: "slide",
        options: [
          { value: "slide", label: "Slide" },
          { value: "fade", label: "Fade (1 slide)" },
        ],
      },
      { key: "arrows", label: "Navigation arrows", type: "toggle", tab: "content", group: "Navigation", default: true },
      {
        key: "arrowsPosition",
        label: "Arrows position",
        type: "select",
        tab: "content",
        group: "Navigation",
        default: "sides",
        options: [
          { value: "sides", label: "Both sides, centered" },
          { value: "top-right", label: "Top right" },
          { value: "bottom-right", label: "Bottom right" },
          { value: "bottom-center", label: "Bottom center" },
        ],
        showIf: { key: "arrows", equals: true },
      },
      { key: "dots", label: "Pagination dots", type: "toggle", tab: "content", group: "Navigation", default: true },
      {
        key: "dotsPosition",
        label: "Dots position",
        type: "select",
        tab: "content",
        group: "Navigation",
        default: "bottom-center",
        options: [
          { value: "bottom-center", label: "Bottom center" },
          { value: "bottom-left", label: "Bottom left" },
          { value: "bottom-right", label: "Bottom right" },
          { value: "below", label: "Below the slider" },
        ],
        showIf: { key: "dots", equals: true },
      },
      { key: "showText", label: "Show slide text and button", type: "toggle", tab: "content", group: "Slide text", default: true },
      { key: "overlay", label: "Darken image (%)", type: "number", tab: "style", group: "Slide text", default: 20, min: 0, max: 90, css: { property: "--overlay", format: (v) => (typeof v === "number" ? String(v / 100) : null) } },
      { key: "arrowBg", label: "Arrow background", type: "color", tab: "style", group: "Navigation", default: "", css: { property: "--arrow-bg" } },
      { key: "arrowColor", label: "Arrow color", type: "color", tab: "style", group: "Navigation", default: "", css: { property: "--arrow-color" } },
      { key: "dotColor", label: "Active dot color", type: "color", tab: "style", group: "Navigation", default: "", css: { property: "--dot-color" } },
      ...typographyFields("slideTitle", " .w-slide-title", { group: "Slide title", align: false, size: 44 }),
      ...typographyFields("slideText", " .w-slide-text", { group: "Slide text style", align: false, size: 18 }),
      { key: "btnBg", label: "Button background", type: "color", tab: "style", group: "Slide button", default: "", css: { property: "--btn-bg", selector: " .w-btn" } },
      { key: "btnColor", label: "Button text", type: "color", tab: "style", group: "Slide button", default: "", css: { property: "--btn-color", selector: " .w-btn" } },
    ],
  },
  {
    type: "products",
    name: "Products",
    icon: ShoppingBag,
    category: "commerce",
    description: "Products from AMS in a grid or slider",
    fields: [
      { key: "source", label: "Products", type: "select", tab: "content", group: "Source", default: "new", options: PRODUCT_SOURCES },
      { key: "category", label: "Category", type: "reference", resource: "category", tab: "content", group: "Source", default: "", placeholder: "Choose a category", showIf: { key: "source", equals: "category" } },
      { key: "brand", label: "Brand", type: "reference", resource: "brand", tab: "content", group: "Source", default: "", placeholder: "Choose a brand", showIf: { key: "source", equals: "brand" } },
      { key: "sort", label: "Order", type: "select", tab: "content", group: "Source", default: "new", options: SORTS, showIf: { key: "source", equals: ["all", "category", "brand"] } },
      { key: "limit", label: "How many", type: "number", tab: "content", group: "Source", default: 8, min: 1, max: 48, step: 1 },
      ...collectionFields({ columns: 4 }),
      ...productCardFields(),
    ],
  },
  {
    type: "categories",
    name: "Categories",
    icon: Tags,
    category: "commerce",
    description: "Categories from AMS",
    fields: [
      {
        key: "source",
        label: "Categories",
        type: "select",
        tab: "content",
        group: "Source",
        default: "popular",
        options: [
          { value: "popular", label: "Popular categories" },
          { value: "all", label: "All top-level categories" },
        ],
      },
      { key: "limit", label: "How many", type: "number", tab: "content", group: "Source", default: 8, min: 1, max: 48, step: 1 },
      ...collectionFields({ columns: 6, layouts: ["grid", "slider", "marquee"] }),
      { key: "showImage", label: "Image", type: "toggle", tab: "content", group: "Category card", default: true },
      { key: "showName", label: "Name", type: "toggle", tab: "content", group: "Category card", default: true },
      {
        key: "shape",
        label: "Card shape",
        type: "select",
        tab: "content",
        group: "Category card",
        default: "theme",
        options: [
          { value: "theme", label: "Theme default" },
          { value: "card", label: "Card" },
          { value: "round", label: "Round" },
          { value: "square", label: "Square tile" },
        ],
      },
      { key: "imageSize", label: "Image size", type: "number", tab: "style", group: "Category card", default: null, min: 32, max: 400, unit: "px", responsive: true, css: { property: "--cat-img", format: px } },
      { key: "cardBg", label: "Card background", type: "color", tab: "style", group: "Category card", default: "", css: { property: "--card-bg" } },
      ...typographyFields("name", " .w-cat-name", { group: "Name", align: false, size: 14 }),
    ],
  },
  {
    type: "brands",
    name: "Brands",
    icon: Award,
    category: "commerce",
    description: "Brand logos from AMS",
    fields: [
      { key: "limit", label: "How many", type: "number", tab: "content", default: 12, min: 1, max: 60, step: 1 },
      ...collectionFields({ columns: 6, layouts: ["marquee", "grid", "slider"] }),
      { key: "logoHeight", label: "Logo height", type: "number", tab: "content", group: "Logo", default: 56, min: 16, max: 200, unit: "px", responsive: true, css: { property: "--logo-h", format: px } },
      { key: "showName", label: "Show brand name", type: "toggle", tab: "content", group: "Logo", default: false },
      { key: "grayscale", label: "Grey until hover", type: "toggle", tab: "content", group: "Logo", default: false },
      { key: "cardBg", label: "Logo background", type: "color", tab: "style", group: "Logo", default: "", css: { property: "--card-bg" } },
    ],
  },

  // ---- Header & footer ------------------------------------------------------
  {
    type: "logo",
    name: "Logo",
    icon: Sparkles,
    category: "site",
    description: "The store logo (from Theme settings)",
    fields: [
      { key: "image", label: "Logo image", type: "image", tab: "content", default: "", help: "Empty uses the logo from Theme settings, or the store name." },
      { key: "height", label: "Height", type: "number", tab: "content", default: 40, min: 12, max: 240, unit: "px", responsive: true, css: { property: "--logo-h", format: px } },
      ALIGN_JUSTIFY,
      ...typographyFields("text", " .w-el", { group: "Name (no image)", align: false, size: 22 }),
    ],
  },
  {
    type: "menu",
    name: "Menu",
    icon: Menu,
    category: "site",
    description: "A navigation menu from Menus",
    fields: [
      { key: "menu", label: "Menu", type: "reference", resource: "menu", tab: "content", default: "", placeholder: "Choose a menu", help: "Create menus under Menus in the admin menu." },
      {
        key: "direction",
        label: "Direction",
        type: "select",
        tab: "content",
        default: "horizontal",
        options: [
          { value: "horizontal", label: "Horizontal" },
          { value: "vertical", label: "Vertical (list)" },
        ],
      },
      {
        key: "collapse",
        label: "Show as ☰ button on",
        type: "select",
        tab: "content",
        default: "tablet",
        options: [
          { value: "never", label: "Never" },
          { value: "laptop", label: "Laptop and smaller" },
          { value: "tablet", label: "Tablet and mobile" },
          { value: "mobile", label: "Mobile only" },
        ],
        showIf: { key: "direction", equals: "horizontal" },
      },
      ALIGN_JUSTIFY,
      { key: "itemGap", label: "Space between items", type: "number", tab: "style", group: "Items", default: 24, min: 0, max: 80, unit: "px", responsive: true, css: { property: "--menu-gap", format: px } },
      { key: "hoverColor", label: "Hover color", type: "color", tab: "style", group: "Items", default: "", css: { property: "--menu-hover" } },
      { key: "dropdownBg", label: "Dropdown background", type: "color", tab: "style", group: "Items", default: "", css: { property: "--menu-dropdown-bg" } },
      ...typographyFields("item", " .w-menu-link", { group: "Items", align: false, size: 15 }),
    ],
  },
  {
    type: "search",
    name: "Search",
    icon: Search,
    category: "site",
    description: "Product search box",
    fields: [
      {
        key: "style",
        label: "Style",
        type: "select",
        tab: "content",
        default: "box",
        options: [
          { value: "box", label: "Search box" },
          { value: "icon", label: "Icon (opens a box)" },
        ],
      },
      { key: "placeholder", label: "Placeholder", type: "text", tab: "content", default: "Search products…", max: 80 },
      { key: "width", label: "Box width", type: "number", tab: "style", default: null, min: 120, max: 900, unit: "px", responsive: true, css: { property: "--search-w", format: px } },
      { key: "inputBg", label: "Box background", type: "color", tab: "style", default: "", css: { property: "--search-bg" } },
      { key: "inputBorder", label: "Box border", type: "color", tab: "style", default: "", css: { property: "--search-border" } },
      { key: "iconColor", label: "Icon color", type: "color", tab: "style", default: "", css: { property: "--icon-color" } },
      { key: "inputRadius", label: "Radius", type: "number", tab: "style", default: null, min: 0, max: 40, unit: "px", css: { property: "--search-radius", format: px } },
    ],
  },
  {
    type: "cart",
    name: "Cart",
    icon: ShoppingCart,
    category: "site",
    description: "Cart icon with item count",
    fields: [
      { key: "label", label: "Text next to icon", type: "text", tab: "content", default: "", max: 30 },
      { key: "showCount", label: "Show item count", type: "toggle", tab: "content", default: true },
      { key: "showTotal", label: "Show cart total", type: "toggle", tab: "content", default: false },
      ALIGN_JUSTIFY,
      { key: "iconColor", label: "Icon color", type: "color", tab: "style", default: "", css: { property: "--icon-color" } },
      { key: "iconSize", label: "Icon size", type: "number", tab: "style", default: 22, min: 12, max: 60, unit: "px", css: { property: "--icon-size", format: px } },
      { key: "badgeBg", label: "Count background", type: "color", tab: "style", default: "", css: { property: "--badge-bg" } },
    ],
  },
  {
    type: "account",
    name: "Account",
    icon: UserRound,
    category: "site",
    description: "Login / my account link",
    fields: [
      { key: "label", label: "Text next to icon", type: "text", tab: "content", default: "", max: 30 },
      ALIGN_JUSTIFY,
      { key: "iconColor", label: "Icon color", type: "color", tab: "style", default: "", css: { property: "--icon-color" } },
      { key: "iconSize", label: "Icon size", type: "number", tab: "style", default: 22, min: 12, max: 60, unit: "px", css: { property: "--icon-size", format: px } },
    ],
  },

  // ---- Built-in page content ------------------------------------------------
  {
    type: "product-main",
    name: "Product details",
    icon: Box,
    category: "page",
    description: "Gallery, price, variants and add to cart",
    pageKinds: ["product"],
    locked: true,
    fields: [
      {
        key: "galleryPosition",
        label: "Gallery position",
        type: "select",
        tab: "content",
        group: "Layout",
        default: "left",
        options: [
          { value: "left", label: "Left" },
          { value: "right", label: "Right" },
        ],
      },
      { key: "showSku", label: "SKU", type: "toggle", tab: "content", group: "Show", default: true },
      { key: "showBrand", label: "Brand", type: "toggle", tab: "content", group: "Show", default: true },
      { key: "showCategory", label: "Category", type: "toggle", tab: "content", group: "Show", default: true },
      { key: "showStock", label: "Stock", type: "toggle", tab: "content", group: "Show", default: true },
      { key: "showRating", label: "Rating", type: "toggle", tab: "content", group: "Show", default: true },
      { key: "showShortDescription", label: "Short description", type: "toggle", tab: "content", group: "Show", default: true },
      { key: "showBuyNow", label: "Buy now button", type: "toggle", tab: "content", group: "Show", default: true },
      { key: "showShare", label: "Share links", type: "toggle", tab: "content", group: "Show", default: true },
      { key: "showTabs", label: "Description & specification tabs", type: "toggle", tab: "content", group: "Show", default: true },
      { key: "showRelated", label: "Related products", type: "toggle", tab: "content", group: "Show", default: true },
      { key: "addToCartText", label: "Add to cart text", type: "text", tab: "content", group: "Labels", default: "Add to cart", max: 40 },
      { key: "buyNowText", label: "Buy now text", type: "text", tab: "content", group: "Labels", default: "Buy now", max: 40 },
      { key: "relatedTitle", label: "Related products title", type: "text", tab: "content", group: "Labels", default: "You may also like", max: 80 },
      { key: "priceColor", label: "Price color", type: "color", tab: "style", default: "", css: { property: "--price-color" } },
      ...typographyFields("title", " .w-pd-title", { group: "Title", align: false, size: 28 }),
      { key: "btnBg", label: "Button background", type: "color", tab: "style", group: "Buttons", default: "", css: { property: "--btn-bg", selector: " .w-btn" } },
      { key: "btnColor", label: "Button text", type: "color", tab: "style", group: "Buttons", default: "", css: { property: "--btn-color", selector: " .w-btn" } },
    ],
  },
  {
    type: "shop-main",
    name: "Product listing",
    icon: Store,
    category: "page",
    description: "All products with filters, sort and pages",
    pageKinds: ["shop", "category"],
    locked: true,
    fields: [
      {
        key: "paging",
        label: "Loading more",
        type: "select",
        tab: "content",
        group: "Listing",
        default: "pagination",
        options: [
          { value: "pagination", label: "Page numbers" },
          { value: "infinite", label: "Infinite scroll" },
          { value: "button", label: "Load more button" },
        ],
      },
      { key: "perPage", label: "Products per page", type: "number", tab: "content", group: "Listing", default: 24, min: 4, max: 60, step: 1 },
      { key: "showFilters", label: "Filters", type: "toggle", tab: "content", group: "Listing", default: true },
      {
        key: "filterPosition",
        label: "Filter position",
        type: "select",
        tab: "content",
        group: "Listing",
        default: "left",
        options: [
          { value: "left", label: "Left sidebar" },
          { value: "right", label: "Right sidebar" },
          { value: "top", label: "Above products" },
        ],
        showIf: { key: "showFilters", equals: true },
      },
      { key: "showSort", label: "Sort menu", type: "toggle", tab: "content", group: "Listing", default: true },
      { key: "columns", label: "Columns", type: "number", tab: "content", group: "Listing", default: 4, min: 1, max: 6, step: 1, responsive: true, css: { property: "--cols", format: raw } },
      { key: "gap", label: "Gap", type: "number", tab: "content", group: "Listing", default: 16, min: 0, max: 60, unit: "px", responsive: true, css: { property: "--gap", format: px } },
      ...productCardFields(),
    ],
  },
  {
    type: "cart-main",
    name: "Cart",
    icon: ShoppingCart,
    category: "page",
    description: "Cart items and totals",
    pageKinds: ["cart"],
    locked: true,
    fields: [
      { key: "emptyText", label: "Empty cart text", type: "text", tab: "content", group: "Labels", default: "Your cart is empty.", max: 200 },
      { key: "continueText", label: "Continue shopping text", type: "text", tab: "content", group: "Labels", default: "Continue shopping", max: 40 },
      { key: "checkoutText", label: "Checkout button text", type: "text", tab: "content", group: "Labels", default: "Proceed to checkout", max: 40 },
      { key: "subtotalText", label: "Subtotal label", type: "text", tab: "content", group: "Labels", default: "Subtotal", max: 40 },
      { key: "panelBg", label: "Summary background", type: "color", tab: "style", default: "", css: { property: "--panel-bg" } },
      { key: "btnBg", label: "Button background", type: "color", tab: "style", default: "", css: { property: "--btn-bg", selector: " .w-btn" } },
      { key: "btnColor", label: "Button text", type: "color", tab: "style", default: "", css: { property: "--btn-color", selector: " .w-btn" } },
    ],
  },
  {
    type: "checkout-main",
    name: "Checkout form",
    icon: CreditCard,
    category: "page",
    description: "Customer details, delivery and payment",
    pageKinds: ["checkout"],
    locked: true,
    fields: [
      { key: "title", label: "Form title", type: "text", tab: "content", group: "Labels", default: "Shipping details", max: 80 },
      { key: "buttonText", label: "Order button text", type: "text", tab: "content", group: "Labels", default: "Place order", max: 40 },
      { key: "summaryTitle", label: "Summary title", type: "text", tab: "content", group: "Labels", default: "Your order", max: 80 },
      {
        key: "fields",
        label: "Form fields",
        type: "repeater",
        tab: "content",
        group: "Form",
        itemLabel: "label",
        max: 20,
        help: "Name, phone and address are needed for an order and can't be removed or made optional. Add more fields (they are sent as the order note).",
        default: [
          { key: "name", label: "Full name", placeholder: "Your name", required: true, enabled: true, width: "full" },
          { key: "phone", label: "Phone", placeholder: "01XXXXXXXXX", required: true, enabled: true, width: "half" },
          { key: "email", label: "Email", placeholder: "you@example.com", required: false, enabled: false, width: "half" },
          { key: "address", label: "Address", placeholder: "House, road, area", required: true, enabled: true, width: "full" },
          { key: "city", label: "City / district", placeholder: "", required: false, enabled: true, width: "half" },
          { key: "alt_phone", label: "Alternative phone", placeholder: "", required: false, enabled: false, width: "half" },
          { key: "note", label: "Order note", placeholder: "Anything we should know?", required: false, enabled: true, width: "full" },
        ],
        fields: formFieldItem,
      },
      { key: "panelBg", label: "Summary background", type: "color", tab: "style", default: "", css: { property: "--panel-bg" } },
      { key: "labelColor", label: "Label color", type: "color", tab: "style", default: "", css: { property: "color", selector: " .w-label" } },
      { key: "inputBg", label: "Field background", type: "color", tab: "style", default: "", css: { property: "--input-bg" } },
      { key: "inputBorder", label: "Field border", type: "color", tab: "style", default: "", css: { property: "--input-border" } },
      { key: "btnBg", label: "Button background", type: "color", tab: "style", default: "", css: { property: "--btn-bg", selector: " .w-btn" } },
      { key: "btnColor", label: "Button text", type: "color", tab: "style", default: "", css: { property: "--btn-color", selector: " .w-btn" } },
    ],
  },
  {
    type: "order-success-main",
    name: "Order confirmation",
    icon: PackageCheck,
    category: "page",
    description: "Thank-you message and order summary",
    pageKinds: ["order-success"],
    locked: true,
    fields: [
      { key: "title", label: "Title", type: "text", tab: "content", default: "Thank you for your order!", max: 120 },
      { key: "message", label: "Message", type: "text", tab: "content", default: "We received your order and will call you to confirm it soon.", multiline: true, max: 1000 },
      { key: "showSummary", label: "Show order summary", type: "toggle", tab: "content", default: true },
      { key: "buttonText", label: "Button text", type: "text", tab: "content", default: "Continue shopping", max: 40 },
      ...typographyFields("title", " .w-success-title", { group: "Title", align: true, size: 28 }),
    ],
  },
  {
    type: "account-main",
    name: "Customer account",
    icon: CircleUser,
    category: "page",
    description: "Login, orders and profile",
    pageKinds: ["account"],
    locked: true,
    fields: [
      { key: "loginTitle", label: "Login title", type: "text", tab: "content", default: "Log in with your phone", max: 80 },
      { key: "ordersTitle", label: "Orders title", type: "text", tab: "content", default: "My orders", max: 80 },
      { key: "btnBg", label: "Button background", type: "color", tab: "style", default: "", css: { property: "--btn-bg", selector: " .w-btn" } },
      { key: "btnColor", label: "Button text", type: "color", tab: "style", default: "", css: { property: "--btn-color", selector: " .w-btn" } },
    ],
  },
  {
    type: "contact-form",
    name: "Contact form",
    icon: FileText,
    category: "page",
    description: "Message form (sent to AMS)",
    fields: [
      { key: "buttonText", label: "Button text", type: "text", tab: "content", default: "Send message", max: 40 },
      { key: "successText", label: "Success message", type: "text", tab: "content", default: "Thanks! We'll get back to you soon.", max: 200 },
      ...buttonStyleFields(" .w-btn"),
    ],
  },
  {
    type: "store-info",
    name: "Store info",
    icon: Columns3,
    category: "site",
    description: "Store address, phone and email (from store settings)",
    fields: [
      { key: "showEmail", label: "Email", type: "toggle", tab: "content", default: true },
      { key: "showPhone", label: "Phone", type: "toggle", tab: "content", default: true },
      { key: "showAddress", label: "Description", type: "toggle", tab: "content", default: false },
      ...typographyFields("text", " .w-el", { group: "Text", align: true }),
    ],
  },
];

const BY_TYPE = new Map(WIDGETS.map((w) => [w.type, w]));
const FIELDS_CACHE = new Map<string, FieldDef[]>();

export function getWidget(type: string): WidgetDef | undefined {
  return BY_TYPE.get(type);
}

/** All fields of a widget, including the shared Advanced box fields. */
export function widgetFields(type: string): FieldDef[] {
  let fields = FIELDS_CACHE.get(type);
  if (!fields) {
    fields = [...(BY_TYPE.get(type)?.fields ?? []), ...boxFields()];
    FIELDS_CACHE.set(type, fields);
  }
  return fields;
}

/** Widgets offered in the picker on a page of this kind. */
export function widgetsForPage(kind: PageKind | "header" | "footer"): WidgetDef[] {
  return WIDGETS.filter((w) => !w.pageKinds || (kind !== "header" && kind !== "footer" && w.pageKinds.includes(kind)));
}

/** Checkout form fields that every order needs. */
export const REQUIRED_CHECKOUT_FIELDS = ["name", "phone", "address"] as const;

