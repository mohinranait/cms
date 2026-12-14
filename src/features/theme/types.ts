/**
 * Theme data model, shared by the admin editor and the storefront.
 * A store's theme is one JSON document (like Shopify's settings_data.json),
 * stored twice in `theme_configs`: `draft` (edited) and `published` (live).
 * Commerce data (products, categories, brands, orders) is never stored here;
 * sections load it from AMS. Everything the owner writes (titles, button
 * texts, images, custom slides) is stored here.
 */

export type FieldValue = string | number | boolean;

export type ReferenceResource = "slider" | "category";

/** Options of reference fields, by resource. */
export type ReferenceOptions = Partial<Record<ReferenceResource, { value: string; label: string }[]>>;

/** One editable setting, rendered as a form control in the editor. */
export type FieldDef =
  | {
      type: "text" | "textarea" | "url";
      key: string;
      label: string;
      default: string;
      help?: string;
      /** Shown greyed out when empty, e.g. the default heading */
      placeholder?: string;
    }
  | { type: "color"; key: string; label: string; default: string; help?: string }
  /** Image URL; the editor offers an upload button (stored in the CMS database) */
  | { type: "image"; key: string; label: string; default: string; help?: string }
  | { type: "boolean"; key: string; label: string; default: boolean; help?: string }
  /**
   * Picks a record by id: a slider from this CMS (Admin → Sliders) or a
   * category from AMS. Options are loaded by the editor page.
   */
  | { type: "reference"; resource: ReferenceResource; key: string; label: string; default: string; help?: string }
  | { type: "number"; key: string; label: string; default: number; min?: number; max?: number; help?: string }
  | {
      type: "select";
      key: string;
      label: string;
      default: string;
      options: { value: string; label: string }[];
      help?: string;
    };

export type SettingsValues = Record<string, FieldValue>;

/** A repeatable item inside a section (Shopify "block"), e.g. one slide. */
export interface BlockSchema {
  type: string;
  name: string;
  fields: FieldDef[];
}

/** A section type a theme can render (metadata only, no component). */
export interface SectionSchema {
  type: string;
  name: string;
  description?: string;
  fields: FieldDef[];
  /** Only one instance allowed per page (e.g. hero) */
  single?: boolean;
  /** Block types this section accepts */
  blocks?: BlockSchema[];
  /** Most blocks allowed */
  maxBlocks?: number;
}

export type BlockInstance = {
  id: string;
  type: string;
  settings: SettingsValues;
};

/** A section placed on a page. */
export type SectionInstance = {
  /** Stable id, used to select the section from the preview */
  id: string;
  type: string;
  enabled: boolean;
  settings: SettingsValues;
  /** Only for sections whose schema declares `blocks` */
  blocks?: BlockInstance[];
};

/** Plain JSON (type aliases, not interfaces, so it fits Prisma's Json type). */
export type ThemeDocument = {
  /** Global theme settings (colors, layout flags) */
  settings: SettingsValues;
  /** Sections of the home page, in order */
  home: SectionInstance[];
};

/** Everything the editor needs to know about a code theme. */
export interface ThemeSchema {
  key: string;
  name: string;
  /** One line for the theme gallery */
  description: string;
  /** Colors for the gallery card [background, accent] */
  swatch: [string, string];
  settings: FieldDef[];
  sections: SectionSchema[];
  /** Home page for a new store */
  defaultHome: Omit<SectionInstance, "id">[];
}
