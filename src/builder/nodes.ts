/** Settings of sections, rows and columns (widgets are in widgets/). */
import { boxFields, px, raw, type FieldDef, type Option } from "./fields";
import type { NodeKind } from "./types";

const VERTICAL: Option[] = [
  { value: "", label: "Default" },
  { value: "flex-start", label: "Top" },
  { value: "center", label: "Middle" },
  { value: "flex-end", label: "Bottom" },
];

export const SECTION_FIELDS: FieldDef[] = [
  {
    key: "width",
    label: "Content width",
    type: "select",
    tab: "content",
    group: "Layout",
    default: "boxed",
    options: [
      { value: "boxed", label: "Boxed (container)" },
      { value: "full", label: "Full width" },
    ],
    css: { property: "max-width", selector: " > .b-container", format: (v) => (v === "full" ? "none" : null) },
  },
  {
    key: "containerWidth",
    label: "Container width",
    type: "number",
    tab: "content",
    group: "Layout",
    default: null,
    min: 320,
    max: 2400,
    unit: "px",
    help: "Empty uses the theme's container width.",
    showIf: { key: "width", equals: "boxed" },
    css: { property: "max-width", selector: " > .b-container", format: px },
  },
  { key: "minHeight", label: "Minimum height", type: "number", tab: "content", group: "Layout", default: null, min: 0, max: 2000, unit: "px", responsive: true, css: { property: "min-height", format: px } },
  {
    key: "verticalAlign",
    label: "Vertical alignment",
    type: "select",
    tab: "content",
    group: "Layout",
    default: "",
    options: VERTICAL,
    css: { property: "justify-content", format: raw },
  },
  { key: "textColor", label: "Text color", type: "color", tab: "style", group: "Colors", default: "", css: { property: "color" } },
  ...boxFields({ padding: { top: 48, right: 16, bottom: 48, left: 16 } }),
];

export const ROW_FIELDS: FieldDef[] = [
  { key: "columnGap", label: "Column gap", type: "number", tab: "content", group: "Layout", default: 24, min: 0, max: 200, unit: "px", responsive: true, css: { property: "column-gap", format: px } },
  { key: "rowGap", label: "Row gap (wrapped columns)", type: "number", tab: "content", group: "Layout", default: 24, min: 0, max: 200, unit: "px", responsive: true, css: { property: "row-gap", format: px } },
  {
    key: "align",
    label: "Align columns",
    type: "select",
    tab: "content",
    group: "Layout",
    default: "stretch",
    options: [
      { value: "stretch", label: "Stretch (equal height)" },
      { value: "start", label: "Top" },
      { value: "center", label: "Middle" },
      { value: "end", label: "Bottom" },
    ],
    css: { property: "align-items", format: raw },
  },
  ...boxFields(),
];

export const COLUMN_FIELDS: FieldDef[] = [
  {
    key: "span",
    label: "Width (of 12)",
    type: "number",
    tab: "content",
    group: "Layout",
    default: 12,
    min: 1,
    max: 12,
    step: 1,
    responsive: true,
    help: "How many of the row's 12 columns this column uses. Set it per device.",
    css: { property: "grid-column", format: (v) => (typeof v === "number" ? `span ${Math.min(12, Math.max(1, Math.round(v)))} / span ${Math.min(12, Math.max(1, Math.round(v)))}` : null) },
  },
  {
    key: "direction",
    label: "Widgets",
    type: "select",
    tab: "content",
    group: "Layout",
    default: "column",
    options: [
      { value: "column", label: "Stacked (one under another)" },
      { value: "row", label: "Side by side" },
    ],
  },
  {
    key: "hAlign",
    label: "Horizontal alignment",
    type: "select",
    tab: "content",
    group: "Layout",
    default: "",
    options: [
      { value: "", label: "Default" },
      { value: "flex-start", label: "Left" },
      { value: "center", label: "Center" },
      { value: "flex-end", label: "Right" },
      { value: "space-between", label: "Spread out" },
    ],
    responsive: true,
    css: { property: "--h", format: raw },
  },
  {
    key: "vAlign",
    label: "Vertical alignment",
    type: "select",
    tab: "content",
    group: "Layout",
    default: "",
    options: VERTICAL,
    responsive: true,
    css: { property: "--v", format: raw },
  },
  { key: "gap", label: "Space between widgets", type: "number", tab: "content", group: "Layout", default: 16, min: 0, max: 200, unit: "px", responsive: true, css: { property: "gap", format: px } },
  ...boxFields(),
];

export function nodeFields(kind: Exclude<NodeKind, "widget">): FieldDef[] {
  return kind === "section" ? SECTION_FIELDS : kind === "row" ? ROW_FIELDS : COLUMN_FIELDS;
}

/** Column layouts offered when adding a row: spans per column (desktop). */
export const ROW_LAYOUTS: number[][] = [
  [12],
  [6, 6],
  [4, 4, 4],
  [3, 3, 3, 3],
  [4, 8],
  [8, 4],
  [3, 9],
  [9, 3],
  [3, 6, 3],
  [2, 2, 2, 2, 2, 2],
];
