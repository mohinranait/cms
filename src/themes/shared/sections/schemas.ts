import type { FieldDef, SectionSchema } from "@/features/theme/types";

/**
 * Content sections every theme offers. Their content (images, text, buttons)
 * is written by the store owner and stored in the CMS database, not AMS.
 * Renderers: ./index.tsx.
 */

const button: FieldDef[] = [
  { type: "text", key: "buttonText", label: "Button text", default: "", help: "Leave empty to hide the button." },
  { type: "url", key: "buttonLink", label: "Button link", default: "", placeholder: "/products" },
];

const align: FieldDef = {
  type: "select",
  key: "align",
  label: "Text alignment",
  default: "center",
  options: [
    { value: "left", label: "Left" },
    { value: "center", label: "Center" },
    { value: "right", label: "Right" },
  ],
};

const height: FieldDef = {
  type: "select",
  key: "height",
  label: "Height",
  default: "medium",
  options: [
    { value: "small", label: "Small" },
    { value: "medium", label: "Medium" },
    { value: "large", label: "Large" },
  ],
};

/** Grid / slider / auto-scroll with column counts, for collection widgets. */
function layoutFields(layouts: { value: string; label: string }[], desktop: number, mobile: number): FieldDef[] {
  return [
    { type: "select", key: "layout", label: "Design", default: layouts[0].value, options: layouts },
    { type: "number", key: "columnsDesktop", label: "Columns on desktop", default: desktop, min: 1, max: 8 },
    { type: "number", key: "columnsMobile", label: "Columns on mobile", default: mobile, min: 1, max: 4 },
  ];
}

const GRID = { value: "grid", label: "Grid" };
const SLIDER = { value: "slider", label: "Slider" };
const MARQUEE = { value: "marquee", label: "Auto scroll" };

/**
 * "Custom section": the owner builds it from widgets (blocks). Data widgets
 * (products, categories, brands) load from AMS; the slider widget shows a
 * slider from Admin → Sliders; texts and buttons are stored in the theme.
 */
const customSection: SectionSchema = {
  type: "custom",
  name: "Custom section",
  description: "Build your own section from widgets: heading, products, categories, brands, slider, button",
  fields: [
    { type: "color", key: "background", label: "Background color", default: "" },
    {
      type: "select",
      key: "spacing",
      label: "Top & bottom space",
      default: "medium",
      options: [
        { value: "none", label: "None" },
        { value: "small", label: "Small" },
        { value: "medium", label: "Medium" },
        { value: "large", label: "Large" },
      ],
    },
    { type: "boolean", key: "fullWidth", label: "Full width", default: false },
  ],
  maxBlocks: 12,
  blocks: [
    {
      type: "heading",
      name: "Heading",
      fields: [
        { type: "text", key: "title", label: "Title", default: "Section title" },
        { type: "textarea", key: "subtitle", label: "Subtitle", default: "" },
        align,
        {
          type: "select",
          key: "size",
          label: "Size",
          default: "medium",
          options: [
            { value: "small", label: "Small" },
            { value: "medium", label: "Medium" },
            { value: "large", label: "Large" },
          ],
        },
        { type: "color", key: "color", label: "Title color", default: "", help: "Leave empty for the default." },
      ],
    },
    {
      type: "products",
      name: "Products",
      fields: [
        {
          type: "select",
          key: "source",
          label: "Products from",
          default: "latest",
          help: "Loaded from AMS.",
          options: [
            { value: "latest", label: "New arrivals" },
            { value: "best_selling", label: "Best selling" },
            { value: "featured", label: "Featured" },
            { value: "flash_sale", label: "Flash sale" },
            { value: "most_loved", label: "Most loved" },
            { value: "category", label: "A category" },
            { value: "all", label: "All products" },
          ],
        },
        { type: "reference", resource: "category", key: "categoryId", label: "Category", default: "", help: 'Used when "Products from" is "A category".' },
        {
          type: "select",
          key: "sort",
          label: "Sort",
          default: "new",
          help: 'For "A category" and "All products".',
          options: [
            { value: "new", label: "Newest" },
            { value: "best_selling", label: "Best selling" },
            { value: "low_high", label: "Price: low to high" },
            { value: "high_low", label: "Price: high to low" },
            { value: "randomly", label: "Random" },
          ],
        },
        { type: "number", key: "limit", label: "How many products", default: 8, min: 1, max: 30 },
        ...layoutFields([GRID, SLIDER], 4, 2),
      ],
    },
    {
      type: "categories",
      name: "Categories",
      fields: [
        {
          type: "select",
          key: "source",
          label: "Categories",
          default: "popular",
          help: "Loaded from AMS.",
          options: [
            { value: "popular", label: "Popular categories" },
            { value: "all", label: "All top-level categories" },
          ],
        },
        { type: "number", key: "limit", label: "How many", default: 8, min: 1, max: 40 },
        ...layoutFields([GRID, SLIDER, MARQUEE], 6, 3),
        {
          type: "select",
          key: "shape",
          label: "Image shape",
          default: "circle",
          options: [
            { value: "circle", label: "Circle" },
            { value: "square", label: "Square" },
          ],
        },
        { type: "boolean", key: "showName", label: "Show name", default: true },
      ],
    },
    {
      type: "brands",
      name: "Brands",
      fields: [
        { type: "number", key: "limit", label: "How many", default: 12, min: 1, max: 80, help: "Loaded from AMS." },
        ...layoutFields([MARQUEE, GRID, SLIDER], 6, 3),
        { type: "boolean", key: "showName", label: "Show name", default: false },
      ],
    },
    {
      type: "slider",
      name: "Slider",
      fields: [
        { type: "reference", resource: "slider", key: "sliderId", label: "Slider", default: "", help: "Create and edit sliders under Sliders in the admin menu." },
        height,
        { type: "boolean", key: "autoplay", label: "Auto-rotate slides", default: true },
        { type: "number", key: "interval", label: "Seconds per slide", default: 5, min: 3, max: 15 },
      ],
    },
    {
      type: "button",
      name: "Button",
      fields: [
        { type: "text", key: "buttonText", label: "Button text", default: "Shop now" },
        { type: "url", key: "buttonLink", label: "Link", default: "", placeholder: "/products" },
        align,
        {
          type: "select",
          key: "style",
          label: "Style",
          default: "solid",
          options: [
            { value: "solid", label: "Filled" },
            { value: "outline", label: "Outline" },
          ],
        },
      ],
    },
  ],
};

export const sharedSectionSchemas: SectionSchema[] = [
  customSection,
  {
    type: "slideshow",
    name: "Slideshow",
    description: "Your own slides: image, text and a button",
    fields: [
      { type: "boolean", key: "autoplay", label: "Auto-rotate slides", default: true },
      { type: "number", key: "interval", label: "Seconds per slide", default: 5, min: 3, max: 15 },
      height,
    ],
    blocks: [
      {
        type: "slide",
        name: "Slide",
        fields: [
          { type: "image", key: "image", label: "Image", default: "", help: "Wide image, e.g. 1920×800." },
          { type: "image", key: "mobileImage", label: "Mobile image", default: "", help: "Optional, e.g. 800×1000." },
          { type: "text", key: "heading", label: "Heading", default: "" },
          { type: "textarea", key: "text", label: "Text", default: "" },
          ...button,
          align,
        ],
      },
    ],
    maxBlocks: 8,
  },
  {
    type: "image-banner",
    name: "Image banner",
    description: "One large image with text and a button",
    fields: [
      { type: "image", key: "image", label: "Image", default: "" },
      { type: "image", key: "mobileImage", label: "Mobile image", default: "" },
      { type: "text", key: "heading", label: "Heading", default: "Image banner" },
      { type: "textarea", key: "text", label: "Text", default: "" },
      ...button,
      align,
      height,
      { type: "number", key: "overlay", label: "Image darkening (%)", default: 30, min: 0, max: 80 },
    ],
  },
  {
    type: "image-with-text",
    name: "Image with text",
    description: "Image next to a heading, text and a button",
    fields: [
      { type: "image", key: "image", label: "Image", default: "" },
      {
        type: "select",
        key: "imagePosition",
        label: "Image position",
        default: "left",
        options: [
          { value: "left", label: "Left" },
          { value: "right", label: "Right" },
        ],
      },
      { type: "text", key: "heading", label: "Heading", default: "Image with text" },
      { type: "textarea", key: "text", label: "Text", default: "Pair text with an image to tell your brand's story." },
      ...button,
      { type: "color", key: "background", label: "Background color", default: "" },
    ],
  },
  {
    type: "rich-text",
    name: "Rich text",
    description: "Heading, text and a button",
    fields: [
      { type: "text", key: "heading", label: "Heading", default: "Talk about your brand" },
      { type: "textarea", key: "text", label: "Text", default: "Share information about your brand with your customers." },
      ...button,
      align,
      { type: "color", key: "background", label: "Background color", default: "" },
    ],
  },
];
