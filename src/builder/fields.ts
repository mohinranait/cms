/**
 * Field definitions: what a node's settings are, how the editor shows them
 * and (for style fields) which CSS they produce. The editor sidebar, the
 * validation (sanitize.ts) and the CSS compiler (css.ts) are all driven by
 * these definitions, so adding a setting is one entry in a list.
 */
import { DEVICES, type Device, type Json, type Settings, type Spacing } from "./types";

export type FieldTab = "content" | "style" | "advanced";

/** Where a style value goes: `.b-<id><selector> { property: value }`. */
export type CssBinding = {
  property: string;
  /** Appended to the node's class, e.g. " .b-title" or ":hover" */
  selector?: string;
  /** Turns the stored value into a CSS value; return null to emit nothing. */
  format?: (value: Json) => string | null;
};

export type Option = { value: string; label: string };

/** Show a field only when another field of the same node has one of these values. */
export type ShowIf = { key: string; equals: Json | Json[] };

type Base = {
  key: string;
  label: string;
  tab: FieldTab;
  help?: string;
  /** Value per device (desktop, laptop, tablet, mobile) */
  responsive?: boolean;
  css?: CssBinding | CssBinding[];
  showIf?: ShowIf;
  /** Group heading shown above this field in the sidebar */
  group?: string;
};

export type ReferenceResource = "slider" | "menu" | "category" | "brand" | "page";

export type FieldDef = Base &
  (
    | { type: "text"; default: string; placeholder?: string; multiline?: boolean; max?: number }
    | { type: "number"; default: number | null; min?: number; max?: number; step?: number; unit?: string }
    | { type: "select"; default: string; options: Option[] }
    | { type: "toggle"; default: boolean }
    | { type: "color"; default: string }
    | { type: "image"; default: string }
    | { type: "link"; default: string }
    | { type: "spacing"; default: Spacing | null }
    | { type: "align"; default: string; options: Option[] }
    | { type: "font"; default: string }
    | { type: "reference"; resource: ReferenceResource; default: string; placeholder?: string }
    | {
        type: "repeater";
        default: Settings[];
        fields: FieldDef[];
        /** Key of the item field used as its title in the list */
        itemLabel: string;
        max?: number;
      }
  );

export type FieldType = FieldDef["type"];

// ---- Reading values -------------------------------------------------------

const isObject = (v: Json | undefined): v is { [key: string]: Json } =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** True when a stored value is a per-device object. */
export function isResponsiveValue(v: Json | undefined): v is { [key: string]: Json } {
  return isObject(v) && Object.keys(v).some((k) => (DEVICES as readonly string[]).includes(k));
}

/** The value set for exactly this device (no inheritance), or undefined. */
export function ownValue(settings: Settings, field: FieldDef, device: Device): Json | undefined {
  const v = settings[field.key];
  if (!field.responsive) return device === "desktop" ? v : undefined;
  if (isResponsiveValue(v)) return v[device];
  return device === "desktop" ? v : undefined;
}

/** The effective value on a device: its own, else the next larger device's, else the default. */
export function fieldValue(settings: Settings, field: FieldDef, device: Device = "desktop"): Json {
  if (field.responsive) {
    for (let i = DEVICES.indexOf(device); i >= 0; i--) {
      const v = ownValue(settings, field, DEVICES[i]);
      if (v !== undefined && v !== null && v !== "") return v;
    }
    return field.default as Json;
  }
  const v = settings[field.key];
  return v === undefined ? (field.default as Json) : v;
}

/** Returns new settings with `value` stored for `device` (or the whole value when not responsive). */
export function setFieldValue(settings: Settings, field: FieldDef, device: Device, value: Json): Settings {
  if (!field.responsive) return { ...settings, [field.key]: value };
  const current = settings[field.key];
  const perDevice: { [key: string]: Json } = isResponsiveValue(current)
    ? { ...current }
    : current === undefined
      ? {}
      : { desktop: current };
  if (value === null || value === "") delete perDevice[device];
  else perDevice[device] = value;
  return { ...settings, [field.key]: perDevice };
}

/** Whether a field is visible given the node's current values. */
export function isFieldShown(field: FieldDef, fields: FieldDef[], settings: Settings): boolean {
  if (!field.showIf) return true;
  const dep = fields.find((f) => f.key === field.showIf!.key);
  const v = dep ? fieldValue(settings, dep) : settings[field.showIf.key];
  const wanted = field.showIf.equals;
  return Array.isArray(wanted) ? wanted.includes(v) : v === wanted;
}

/** Desktop values of all fields, for renderers (responsive values go through CSS). */
export function resolveSettings(settings: Settings, fields: FieldDef[]): Settings {
  const out: Settings = {};
  for (const f of fields) out[f.key] = fieldValue(settings, f);
  return out;
}

// ---- Typed accessors for renderers ------------------------------------------

export const str = (v: Json | undefined, fallback = ""): string => (typeof v === "string" ? v : fallback);
export const num = (v: Json | undefined, fallback = 0): number =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;
export const bool = (v: Json | undefined, fallback = false): boolean => (typeof v === "boolean" ? v : fallback);
export const list = (v: Json | undefined): Settings[] =>
  Array.isArray(v) ? v.filter((i): i is Settings => isObject(i)) : [];

// ---- CSS value formatters ---------------------------------------------------

export const px = (v: Json): string | null => (typeof v === "number" && Number.isFinite(v) ? `${v}px` : null);
export const raw = (v: Json): string | null => (typeof v === "string" && v !== "" ? v : typeof v === "number" ? String(v) : null);

// ---- Common field groups ----------------------------------------------------

export const ALIGN_OPTIONS: Option[] = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];

const SHADOWS: Record<string, string> = {
  none: "none",
  sm: "0 1px 2px rgb(0 0 0 / 0.06), 0 1px 3px rgb(0 0 0 / 0.1)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
};

const spacingField = (key: "margin" | "padding", label: string, def: Spacing | null = null): FieldDef => ({
  key,
  label,
  type: "spacing",
  tab: "advanced",
  group: "Spacing",
  responsive: true,
  default: def,
  css: { property: key },
});

/** Spacing, background, border, shadow and visibility, shared by every node. */
export function boxFields({ padding = null as Spacing | null } = {}): FieldDef[] {
  return [
    spacingField("margin", "Margin"),
    spacingField("padding", "Padding", padding),
    { key: "bgColor", label: "Background color", type: "color", tab: "advanced", group: "Background", default: "", css: { property: "background-color" } },
    {
      key: "bgImage",
      label: "Background image",
      type: "image",
      tab: "advanced",
      group: "Background",
      default: "",
      css: [
        { property: "background-image", format: (v) => (typeof v === "string" && v ? `url("${v}")` : null) },
        { property: "background-size", format: (v) => (typeof v === "string" && v ? "cover" : null) },
        { property: "background-position", format: (v) => (typeof v === "string" && v ? "center" : null) },
      ],
    },
    { key: "borderWidth", label: "Border width", type: "number", tab: "advanced", group: "Border", default: null, min: 0, max: 20, unit: "px", css: [{ property: "border-width", format: px }, { property: "border-style", format: (v) => (typeof v === "number" && v > 0 ? "solid" : null) }] },
    { key: "borderColor", label: "Border color", type: "color", tab: "advanced", group: "Border", default: "", css: { property: "border-color" } },
    { key: "radius", label: "Corner radius", type: "number", tab: "advanced", group: "Border", default: null, min: 0, max: 200, unit: "px", responsive: true, css: [{ property: "border-radius", format: px }, { property: "overflow", format: (v) => (typeof v === "number" && v > 0 ? "hidden" : null) }] },
    {
      key: "shadow",
      label: "Shadow",
      type: "select",
      tab: "advanced",
      group: "Border",
      default: "none",
      options: [
        { value: "none", label: "None" },
        { value: "sm", label: "Small" },
        { value: "md", label: "Medium" },
        { value: "lg", label: "Large" },
        { value: "xl", label: "Extra large" },
      ],
      css: { property: "box-shadow", format: (v) => (typeof v === "string" && v !== "none" ? (SHADOWS[v] ?? null) : null) },
    },
    {
      key: "hidden",
      label: "Hide on this device",
      type: "toggle",
      tab: "advanced",
      group: "Visibility",
      default: false,
      responsive: true,
      help: "Switch device at the top to hide it only on desktop, laptop, tablet or mobile.",
      css: { property: "display", format: (v) => (v === true ? "none" : v === false ? "revert-layer" : null) },
    },
    { key: "cssId", label: "Anchor id", type: "text", tab: "advanced", group: "Attributes", default: "", max: 60, help: "Link to it with #id." },
  ];
}

/** Text color, size, weight, alignment etc. for a text element inside a widget. */
export function typographyFields(
  prefix: string,
  selector: string,
  { group = "Typography", size = null as number | null, align = true } = {},
): FieldDef[] {
  const fields: FieldDef[] = [
    { key: `${prefix}Color`, label: "Color", type: "color", tab: "style", group, default: "", css: { property: "color", selector } },
    { key: `${prefix}Font`, label: "Font", type: "font", tab: "style", group, default: "", css: { property: "font-family", selector, format: (v) => (typeof v === "string" && v ? `"${v}", var(--s-font-body)` : null) } },
    { key: `${prefix}Size`, label: "Size", type: "number", tab: "style", group, default: size, min: 8, max: 160, unit: "px", responsive: true, css: { property: "font-size", selector, format: px } },
    {
      key: `${prefix}Weight`,
      label: "Weight",
      type: "select",
      tab: "style",
      group,
      default: "",
      options: [
        { value: "", label: "Default" },
        { value: "300", label: "Light" },
        { value: "400", label: "Regular" },
        { value: "500", label: "Medium" },
        { value: "600", label: "Semibold" },
        { value: "700", label: "Bold" },
        { value: "800", label: "Extra bold" },
      ],
      css: { property: "font-weight", selector, format: raw },
    },
    { key: `${prefix}LineHeight`, label: "Line height", type: "number", tab: "style", group, default: null, min: 0.8, max: 3, step: 0.05, responsive: true, css: { property: "line-height", selector, format: raw } },
    { key: `${prefix}LetterSpacing`, label: "Letter spacing", type: "number", tab: "style", group, default: null, min: -5, max: 20, step: 0.1, unit: "px", css: { property: "letter-spacing", selector, format: px } },
    {
      key: `${prefix}Transform`,
      label: "Case",
      type: "select",
      tab: "style",
      group,
      default: "",
      options: [
        { value: "", label: "Default" },
        { value: "uppercase", label: "UPPERCASE" },
        { value: "capitalize", label: "Capitalize" },
        { value: "lowercase", label: "lowercase" },
      ],
      css: { property: "text-transform", selector, format: raw },
    },
  ];
  if (align) {
    fields.unshift({
      key: `${prefix}Align`,
      label: "Alignment",
      type: "align",
      tab: "style",
      group,
      default: "",
      options: [...ALIGN_OPTIONS, { value: "justify", label: "Justify" }],
      responsive: true,
      css: { property: "text-align", selector, format: raw },
    });
  }
  return fields;
}

/** Fonts offered in the editor (loaded from Google Fonts on the storefront). */
export const FONTS = [
  "Inter",
  "Roboto",
  "Open Sans",
  "Lato",
  "Poppins",
  "Montserrat",
  "Nunito",
  "Raleway",
  "Work Sans",
  "DM Sans",
  "Manrope",
  "Plus Jakarta Sans",
  "Outfit",
  "Jost",
  "Rubik",
  "Mulish",
  "Hind Siliguri",
  "Noto Sans Bengali",
  "Playfair Display",
  "Lora",
  "Merriweather",
  "Cormorant Garamond",
  "DM Serif Display",
  "Libre Baskerville",
  "Bebas Neue",
  "Oswald",
] as const;
