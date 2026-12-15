import { BASIC_RENDERERS } from "./basic";
import { COMMERCE_RENDERERS } from "./commerce";
import { PAGE_RENDERERS } from "./pages";
import { SITE_RENDERERS } from "./site";
import type { WidgetRenderer } from "./types";

/** Storefront renderer of each widget type (definitions are in builder/widgets/defs.ts). */
export const WIDGET_RENDERERS: Record<string, WidgetRenderer> = {
  ...BASIC_RENDERERS,
  ...COMMERCE_RENDERERS,
  ...SITE_RENDERERS,
  ...PAGE_RENDERERS,
};
