/** Texts the owner set for a section in the theme editor (empty = default). */
export type SectionText = Partial<Record<string, string>>;

/** The owner's text for `key`, or the theme's default. */
export function sectionText(text: SectionText | undefined, key: string, fallback: string): string {
  const v = text?.[key];
  return typeof v === "string" && v.trim() ? v : fallback;
}
