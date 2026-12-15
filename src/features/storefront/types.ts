import type { SettingsValues, ThemeDocument } from "@/features/theme/types";

/** Server-side view of the store serving a request. Contains secrets. */
export interface StorefrontContext {
  tenantId: string;
  slug: string;
  name: string;
  status: "active" | "suspended";
  /** Request host, e.g. "shop.example.com" */
  host: string;
  /** Absolute origin, e.g. "https://shop.example.com" */
  siteUrl: string;
  ams: { baseUrl: string; publicKey: string; privateKey?: string };
  payments: {
    sslcz: { storeId: string; storePassword: string; live: boolean } | null;
    bkash: {
      baseUrl: string;
      appKey: string;
      appSecret: string;
      username: string;
      password: string;
    } | null;
  };
  themeKey: string;
  /** Published theme, or the draft when previewing from the editor */
  theme: ThemeDocument;
  preview: boolean;
  /** Previewing another theme than the store's current one (theme gallery) */
  themePreview: boolean;
  /** Rendered inside the page builder (edit mode) */
  builderEdit: boolean;
}

/** Browser-safe store config (no private keys). */
export interface StorefrontPublicConfig {
  slug: string;
  name: string;
  siteUrl: string;
  ams: { baseUrl: string; publicKey: string };
  themeKey: string;
  settings: SettingsValues;
  preview: boolean;
}
