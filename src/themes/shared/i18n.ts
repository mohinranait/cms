import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { LOCALE_COOKIE, defaultLocale, locales } from "./routing";

/**
 * next-intl request config. Storefront URLs have no locale prefix (they are
 * rewritten per host), so the locale comes from a cookie.
 */
export default getRequestConfig(async () => {
  const requested = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = hasLocale(locales, requested) ? requested : defaultLocale;

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
