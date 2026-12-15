/** Product card and collection (grid / slider) settings shared by several widgets. */
import { px, raw, typographyFields, type FieldDef, type ShowIf } from "../fields";

/** Grid or slider, columns per device, gap and slider behaviour. */
export function collectionFields({
  columns = 4,
  layouts = ["grid", "slider"] as ("grid" | "slider" | "marquee")[],
  group = "Layout",
} = {}): FieldDef[] {
  const labels = { grid: "Grid", slider: "Slider", marquee: "Auto scroll (marquee)" };
  const slider: ShowIf = { key: "layout", equals: "slider" };
  return [
    {
      key: "layout",
      label: "Layout",
      type: "select",
      tab: "content",
      group,
      default: layouts[0],
      options: layouts.map((l) => ({ value: l, label: labels[l] })),
    },
    {
      key: "columns",
      label: "Columns",
      type: "number",
      tab: "content",
      group,
      default: columns,
      min: 1,
      max: 8,
      step: 1,
      responsive: true,
      help: "Items per row. Set it per device.",
      css: { property: "--cols", format: raw },
    },
    { key: "gap", label: "Gap", type: "number", tab: "content", group, default: 16, min: 0, max: 80, unit: "px", responsive: true, css: { property: "--gap", format: px } },
    { key: "autoplay", label: "Autoplay", type: "toggle", tab: "content", group: "Slider", default: false, showIf: slider },
    { key: "interval", label: "Autoplay every (seconds)", type: "number", tab: "content", group: "Slider", default: 4, min: 1, max: 30, step: 0.5, showIf: slider },
    { key: "arrows", label: "Arrows", type: "toggle", tab: "content", group: "Slider", default: true, showIf: slider },
    { key: "dots", label: "Dots", type: "toggle", tab: "content", group: "Slider", default: false, showIf: slider },
    { key: "loop", label: "Loop", type: "toggle", tab: "content", group: "Slider", default: true, showIf: slider },
  ];
}

/** What a product card shows and how it looks. The card's design comes from the theme. */
export function productCardFields(group = "Product card"): FieldDef[] {
  const toggle = (key: string, label: string, def = true): FieldDef => ({ key, label, type: "toggle", tab: "content", group, default: def });
  return [
    toggle("showImage", "Image"),
    toggle("showHoverImage", "Second image on hover"),
    toggle("showTitle", "Title"),
    toggle("showCategory", "Category", false),
    toggle("showBrand", "Brand", false),
    toggle("showRating", "Rating"),
    toggle("showPrice", "Price"),
    toggle("showOldPrice", "Old price"),
    toggle("showBadge", "Discount badge"),
    toggle("showAddToCart", "Add to cart button"),
    toggle("showBuyNow", "Buy now button", false),
    {
      key: "imageRatio",
      label: "Image shape",
      type: "select",
      tab: "content",
      group,
      default: "1/1",
      options: [
        { value: "1/1", label: "Square" },
        { value: "3/4", label: "Portrait (3:4)" },
        { value: "4/5", label: "Portrait (4:5)" },
        { value: "4/3", label: "Landscape (4:3)" },
      ],
      css: { property: "--card-ratio", format: raw },
    },
    {
      key: "titleLines",
      label: "Title lines",
      type: "select",
      tab: "content",
      group,
      default: "2",
      options: [
        { value: "1", label: "1 line" },
        { value: "2", label: "2 lines" },
        { value: "3", label: "3 lines" },
      ],
      css: { property: "--card-title-lines", format: raw },
    },
    { key: "addToCartText", label: "Add to cart text", type: "text", tab: "content", group, default: "Add to cart", max: 40 },
    { key: "buyNowText", label: "Buy now text", type: "text", tab: "content", group, default: "Buy now", max: 40 },
    { key: "cardBg", label: "Card background", type: "color", tab: "style", group: "Card style", default: "", css: { property: "--card-bg" } },
    { key: "cardRadius", label: "Card radius", type: "number", tab: "style", group: "Card style", default: null, min: 0, max: 60, unit: "px", css: { property: "--card-radius", format: px } },
    { key: "cardPadding", label: "Card padding", type: "number", tab: "style", group: "Card style", default: null, min: 0, max: 60, unit: "px", css: { property: "--card-padding", format: px } },
    { key: "cardBorder", label: "Card border color", type: "color", tab: "style", group: "Card style", default: "", css: { property: "--card-border" } },
    ...typographyFields("cardTitle", " .w-card-title", { group: "Card title", align: true }),
    { key: "priceColor", label: "Price color", type: "color", tab: "style", group: "Price", default: "", css: { property: "--price-color" } },
    { key: "priceSize", label: "Price size", type: "number", tab: "style", group: "Price", default: null, min: 10, max: 40, unit: "px", responsive: true, css: { property: "--price-size", format: px } },
    { key: "badgeBg", label: "Badge background", type: "color", tab: "style", group: "Badge", default: "", css: { property: "--badge-bg" } },
    { key: "buttonBg", label: "Button background", type: "color", tab: "style", group: "Buttons", default: "", css: { property: "--card-btn-bg" } },
    { key: "buttonColor", label: "Button text", type: "color", tab: "style", group: "Buttons", default: "", css: { property: "--card-btn-color" } },
  ];
}
