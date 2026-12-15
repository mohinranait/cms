import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/features/auth/constants";
import {
  PREVIEW_HEADER,
  PREVIEW_PARAM,
  STORE_HOST_HEADER,
  isAdminHost,
  normalizeHost,
  rootDomain,
  protocolFor,
} from "@/features/storefront/hosts";
import { themeKeyForHost } from "@/features/storefront/server/host-theme";
import { themeKeys } from "@/themes/keys";
import { previewThemeHint } from "@/features/theme/preview-hint";
import { BUILDER_HEADER, BUILDER_PARAM, isBuilderTheme } from "@/builder/theme-keys";

/**
 * Store pages live under /t/<theme>/<host>/… (one route tree and root layout
 * per code theme). That prefix is internal; visitors never see it.
 */
const THEME_PREFIX = "/t/";
const ADMIN_PATHS = ["/admin", "/login", "/register", "/forgot-password", "/reset-password", "/verify-email"];

export async function proxy(request: NextRequest) {
  const host = normalizeHost(request.headers.get("host") ?? "");
  const { pathname, search } = request.nextUrl;

  // ---- Admin host: the CMS itself -------------------------------------
  if (isAdminHost(host)) {
    if (pathname === "/") return NextResponse.redirect(new URL("/admin", request.url));
    if (pathname.startsWith(THEME_PREFIX) || pathname.startsWith("/s/")) {
      return NextResponse.rewrite(new URL("/_not-found", request.url));
    }
    // Optimistic auth check; requireUser() does the real one.
    if (pathname.startsWith("/admin") && !request.cookies.has(SESSION_COOKIE)) {
      const login = new URL("/login", request.url);
      if (pathname !== "/admin") login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }
    return NextResponse.next();
  }

  // ---- Store host: serve the storefront --------------------------------
  // The admin panel is only on the admin host.
  if (ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    const root = rootDomain();
    return NextResponse.redirect(`${protocolFor(root)}://${root}${pathname}${search}`);
  }

  const preview = request.nextUrl.searchParams.get(PREVIEW_PARAM);
  // A preview link can show another theme (verified again by the page).
  const theme = previewThemeHint(preview) ?? (await themeKeyForHost(host));
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(STORE_HOST_HEADER, host);
  requestHeaders.delete(PREVIEW_HEADER);
  requestHeaders.delete(BUILDER_HEADER);
  if (preview) requestHeaders.set(PREVIEW_HEADER, preview);
  if (preview && request.nextUrl.searchParams.has(BUILDER_PARAM)) requestHeaders.set(BUILDER_HEADER, "1");

  const url = request.nextUrl.clone();
  if (theme === null) {
    url.pathname = "/_not-found";
  } else if (isBuilderTheme(theme)) {
    // Builder themes share one route tree.
    url.pathname = `/s/${encodeURIComponent(host)}${pathname === "/" ? "" : pathname}`;
  } else if (!themeKeys.includes(theme)) {
    // Store exists but has no theme yet: "coming soon" page.
    url.pathname = `${THEME_PREFIX}none/${encodeURIComponent(host)}`;
  } else {
    url.pathname = `${THEME_PREFIX}${theme}/${encodeURIComponent(host)}${pathname}`;
  }
  return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
}

export const config = {
  // Everything except Next.js internals and static files from /public.
  matcher: [
    "/((?!_next/|assets/|scripts/|themes/|.*\\.(?:png|jpe?g|gif|svg|webp|avif|ico|js|css|json|woff2?|mp4|webm)$).*)",
  ],
};
