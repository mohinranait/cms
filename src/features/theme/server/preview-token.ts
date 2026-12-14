import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
import { previewThemeHint } from "../preview-hint";

/**
 * Signed, short-lived token that lets the owner preview the store: the draft
 * of the current theme (editor) or another theme before switching to it.
 * Format: "<tenantId>.<expiresMs>.<themeKey|->.<hmac>".
 */
const TTL_MS = 2 * 60 * 60 * 1000;

function sign(payload: string) {
  return createHmac("sha256", env.ENCRYPTION_KEY).update(`preview:${payload}`).digest("base64url");
}

/** `themeKey` previews that theme instead of the store's current one. */
export function createPreviewToken(tenantId: string, themeKey?: string): string {
  const payload = `${tenantId}.${Date.now() + TTL_MS}.${themeKey || "-"}`;
  return `${payload}.${sign(payload)}`;
}

export type PreviewGrant = { themeKey: string | null } | null;

/** The grant when the token is valid, unexpired and for this tenant; else null. */
export function verifyPreviewToken(token: string | null | undefined, tenantId: string): PreviewGrant {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [id, exp, theme, mac] = parts;
  if (id !== tenantId || !(Number(exp) > Date.now())) return null;
  const expected = Buffer.from(sign(`${id}.${exp}.${theme}`));
  const actual = Buffer.from(mac);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  return { themeKey: previewThemeHint(token) };
}
