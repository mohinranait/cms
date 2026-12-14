/**
 * Theme named in a preview token, read WITHOUT checking the signature.
 * The proxy uses it only to pick which theme's route tree renders the page;
 * the page itself verifies the token before showing anything unpublished.
 * Import-free so src/proxy.ts can use it.
 */
export function previewThemeHint(token: string | null | undefined): string | null {
  const theme = token?.split(".")[2];
  return theme && theme !== "-" && /^[a-z0-9-]{1,40}$/.test(theme) ? theme : null;
}
