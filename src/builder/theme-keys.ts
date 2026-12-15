/**
 * Keys of the builder themes. Import-free so src/proxy.ts can use it; must
 * match BUILDER_THEMES in builder/themes.ts.
 */
export const BUILDER_THEME_KEYS = ["classic", "glow"] as const;

export function isBuilderTheme(key: string | null | undefined): boolean {
  return !!key && (BUILDER_THEME_KEYS as readonly string[]).includes(key);
}

/** Request header the proxy sets when the page is shown inside the builder. */
export const BUILDER_HEADER = "x-akaar-builder";
/** Query parameter the builder adds to the preview URL. */
export const BUILDER_PARAM = "__builder";
