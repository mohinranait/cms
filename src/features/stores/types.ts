export type StoreRole = "owner" | "staff";

/** A store as the signed-in user sees it in lists. */
export interface StoreSummary {
  id: string;
  slug: string;
  name: string;
  status: "active" | "suspended";
  role: StoreRole;
}

/** Store card on the dashboard, with setup progress. */
export interface StoreOverview extends StoreSummary {
  description: string;
  amsConnected: boolean;
  /** Code theme key, null until one is chosen */
  themeKey: string | null;
  /** Verified custom domain (primary first), null when none */
  customDomain: string | null;
  createdAt: Date;
}

/** Editable store information. */
export interface StoreProfile {
  description: string;
  contactEmail: string;
  contactPhone: string;
  country: string;
  currency: string;
  timezone: string;
}

/** A store with its settings. Secrets are never included. */
export interface StoreDetails extends StoreSummary, StoreProfile {
  createdAt: Date;
  settings: {
    amsBaseUrl: string;
    amsPublicKey: string | null;
    hasAmsPrivateKey: boolean;
    amsConnectedAt: Date | null;
  } | null;
}
