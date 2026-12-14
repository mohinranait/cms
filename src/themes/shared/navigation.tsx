"use client";

/**
 * Drop-in replacement for the next-intl navigation helpers used by the
 * original template. Storefront URLs have no locale prefix; the language is
 * kept in a cookie, so switching it sets the cookie and reloads the page.
 */
import NextLink from "next/link";
import {
  usePathname as useNextPathname,
  useRouter as useNextRouter,
} from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { LOCALE_COOKIE } from "./routing";

function setLocaleCookie(locale: string) {
  document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=31536000; samesite=lax`;
}

type LinkProps = ComponentProps<typeof NextLink> & { locale?: string };

export function Link({ locale, onClick, href, ...props }: LinkProps) {
  if (!locale) return <NextLink href={href} onClick={onClick} {...props} />;

  return (
    <NextLink
      href={href}
      {...props}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        e.preventDefault();
        setLocaleCookie(locale);
        window.location.assign(typeof href === "string" ? href : String(href.pathname ?? "/"));
      }}
    />
  );
}

export const usePathname = useNextPathname;

type NavigateOptions = { locale?: string; scroll?: boolean };

export function useRouter() {
  const router = useNextRouter();
  const go = (method: "push" | "replace") => (href: string, options?: NavigateOptions) => {
    if (options?.locale) {
      setLocaleCookie(options.locale);
      window.location.assign(href);
      return;
    }
    router[method](href, options?.scroll === undefined ? undefined : { scroll: options.scroll });
  };
  return { ...router, push: go("push"), replace: go("replace") };
}
