import "server-only";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { db } from "@/prisma/db";
import { decrypt } from "@/lib/crypto";
import { defaultDocument, normalizeDocument } from "@/features/theme/document";
import type { ThemeDocument } from "@/features/theme/types";
import { verifyPreviewToken } from "@/features/theme/server/preview-token";
import { getThemeSchema } from "@/themes";
import { themeKeys } from "@/themes/keys";
import { BUILDER_HEADER, isBuilderTheme } from "@/builder/theme-keys";
import { HOSTS_TAG, tenantTag } from "./cache";
import {
  PREVIEW_HEADER,
  STORE_HOST_HEADER,
  normalizeHost,
  storeUrl,
  subdomainSlug,
} from "../hosts";
import type { StorefrontContext, StorefrontPublicConfig } from "../types";

const REVALIDATE_SECONDS = 300;

/** host → tenant id (cached; cleared when domains change). */
function lookupTenantId(host: string) {
  return unstable_cache(
    async (): Promise<string | null> => {
      const slug = subdomainSlug(host);
      if (slug) {
        const t = await db.orm.public.Tenant.where({ slug }).first();
        return t?.id ?? null;
      }
      const hostname = host.split(":")[0];
      const d = await db.orm.public.Domain.where({ hostname }).first();
      // Custom domains serve the store only after DNS verification.
      return d?.verifiedAt ? d.tenantId : null;
    },
    ["store-host", host],
    { tags: [HOSTS_TAG], revalidate: REVALIDATE_SECONDS },
  )();
}

/** Everything stored about a tenant, JSON-safe (cached per tenant). */
function loadTenant(tenantId: string) {
  return unstable_cache(
    async () => {
      const [t, s, theme] = await Promise.all([
        db.orm.public.Tenant.where({ id: tenantId }).first(),
        db.orm.public.TenantSettings.where({ tenantId }).first(),
        db.orm.public.ThemeConfig.where({ tenantId }).first(),
      ]);
      if (!t) return null;
      return {
        id: t.id,
        slug: t.slug,
        name: t.name,
        status: t.status,
        settings: s && {
          amsBaseUrl: s.amsBaseUrl,
          amsPublicKey: s.amsPublicKey,
          amsPrivateKeyEnc: s.amsPrivateKeyEnc,
          sslczStoreId: s.sslczStoreId,
          sslczStorePasswordEnc: s.sslczStorePasswordEnc,
          sslczLive: s.sslczLive,
          bkashBaseUrl: s.bkashBaseUrl,
          bkashAppKey: s.bkashAppKey,
          bkashAppSecretEnc: s.bkashAppSecretEnc,
          bkashUsername: s.bkashUsername,
          bkashPasswordEnc: s.bkashPasswordEnc,
        },
        theme: theme && {
          themeKey: theme.themeKey,
          draft: theme.draft as unknown,
          published: theme.published as unknown,
        },
      };
    },
    ["store-tenant", tenantId],
    { tags: [tenantTag(tenantId)], revalidate: REVALIDATE_SECONDS },
  )();
}

function decryptOrNull(value: string | null | undefined) {
  if (!value) return null;
  try {
    return decrypt(value);
  } catch {
    return null;
  }
}

/** Resolves the store for a host, or null if none. Deduplicated per request. */
export const resolveStorefront = cache(
  async (rawHost: string, previewToken: string | null): Promise<StorefrontContext | null> => {
    const host = normalizeHost(rawHost);
    const tenantId = await lookupTenantId(host);
    if (!tenantId) return null;

    const t = await loadTenant(tenantId);
    if (!t) return null;

    const grant = verifyPreviewToken(previewToken, t.id);
    const preview = grant !== null;
    const currentKey = t.theme?.themeKey ?? null;
    // Previewing another theme (theme gallery) shows its defaults; previewing
    // the current one (editor) shows the draft.
    const themeKey =
      grant?.themeKey && (themeKeys.includes(grant.themeKey) || isBuilderTheme(grant.themeKey)) ? grant.themeKey : currentKey;
    const builder = isBuilderTheme(themeKey);
    const schema = getThemeSchema(builder ? null : themeKey);
    const theme: ThemeDocument =
      builder || themeKey !== currentKey
        ? defaultDocument(schema)
        : normalizeDocument(schema, preview ? t.theme?.draft : t.theme?.published);
    const s = t.settings;
    const sslczPassword = decryptOrNull(s?.sslczStorePasswordEnc);
    const bkashSecret = decryptOrNull(s?.bkashAppSecretEnc);
    const bkashPassword = decryptOrNull(s?.bkashPasswordEnc);

    return {
      tenantId: t.id,
      slug: t.slug,
      name: t.name,
      status: t.status,
      host,
      siteUrl: storeUrl(host),
      ams: {
        baseUrl: s?.amsBaseUrl ?? "",
        publicKey: s?.amsPublicKey ?? "",
        privateKey: decryptOrNull(s?.amsPrivateKeyEnc) ?? undefined,
      },
      payments: {
        sslcz:
          s?.sslczStoreId && sslczPassword
            ? { storeId: s.sslczStoreId, storePassword: sslczPassword, live: s.sslczLive }
            : null,
        bkash:
          s?.bkashBaseUrl && s.bkashAppKey && bkashSecret && s.bkashUsername && bkashPassword
            ? {
                baseUrl: s.bkashBaseUrl,
                appKey: s.bkashAppKey,
                appSecret: bkashSecret,
                username: s.bkashUsername,
                password: bkashPassword,
              }
            : null,
      },
      themeKey: builder ? themeKey! : schema.key,
      theme,
      preview,
      /** Previewing another theme than the store's current one (theme gallery) */
      themePreview: themeKey !== currentKey,
      builderEdit: false,
    };
  },
);

/**
 * The store serving the current request. 404s when the host has no store.
 * Use in storefront Server Components, Route Handlers and Server Actions.
 */
export async function getStorefront(): Promise<StorefrontContext> {
  const h = await headers();
  const host = h.get(STORE_HOST_HEADER) ?? h.get("host") ?? "";
  const store = await resolveStorefront(host, h.get(PREVIEW_HEADER));
  if (!store) notFound();
  // Outlines, "+" buttons and click-to-select only inside the editor.
  return store.preview && h.get(BUILDER_HEADER) === "1" ? { ...store, builderEdit: true } : store;
}

/** The part of the store config that is safe to send to the browser. */
export function toPublicConfig(store: StorefrontContext): StorefrontPublicConfig {
  return {
    slug: store.slug,
    name: store.name,
    siteUrl: store.siteUrl,
    ams: { baseUrl: store.ams.baseUrl, publicKey: store.ams.publicKey },
    themeKey: store.themeKey,
    settings: store.theme.settings,
    preview: store.preview,
  };
}
