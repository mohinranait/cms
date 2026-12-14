import "server-only";
import { db } from "@/prisma/db";

/** Payment settings as the admin form sees them. Secrets are never included. */
export interface PaymentSettings {
  sslczStoreId: string;
  hasSslczPassword: boolean;
  sslczLive: boolean;
  bkashBaseUrl: string;
  bkashAppKey: string;
  hasBkashAppSecret: boolean;
  bkashUsername: string;
  hasBkashPassword: boolean;
}

export async function getPaymentSettings(tenantId: string): Promise<PaymentSettings> {
  const s = await db.orm.public.TenantSettings.where({ tenantId }).first();
  return {
    sslczStoreId: s?.sslczStoreId ?? "",
    hasSslczPassword: !!s?.sslczStorePasswordEnc,
    sslczLive: s?.sslczLive ?? false,
    bkashBaseUrl: s?.bkashBaseUrl ?? "",
    bkashAppKey: s?.bkashAppKey ?? "",
    hasBkashAppSecret: !!s?.bkashAppSecretEnc,
    bkashUsername: s?.bkashUsername ?? "",
    hasBkashPassword: !!s?.bkashPasswordEnc,
  };
}
