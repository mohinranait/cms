export const locales = ["en", "bn"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Cookie that holds the visitor's language (same name next-intl uses). */
export const LOCALE_COOKIE = "NEXT_LOCALE";
