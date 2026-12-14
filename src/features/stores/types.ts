/** A store as the signed-in user sees it in lists. */
export interface StoreSummary {
  id: string;
  slug: string;
  name: string;
  status: "active" | "suspended";
  role: "owner" | "staff";
}

/** A store with its settings. Secrets are never included. */
export interface StoreDetails extends StoreSummary {
  settings: {
    amsBaseUrl: string;
    amsPublicKey: string | null;
    hasAmsPrivateKey: boolean;
    amsConnectedAt: Date | null;
  } | null;
}
