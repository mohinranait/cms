import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { db } from "@/prisma/db";
import { getStorefront } from "@/features/storefront/server/context";
import { tenantTag } from "@/features/storefront/server/cache";
import { storeInfo } from "./ams";

/** Contact details: the store's own settings first, AMS as fallback. */
export const getStoreProfile = cache(async () => {
  const store = await getStorefront();
  const tenant = await unstable_cache(
    async () => {
      const t = await db.orm.public.Tenant.where({ id: store.tenantId }).first();
      return t ? { description: t.description, email: t.contactEmail, phone: t.contactPhone, currency: t.currency } : null;
    },
    ["builder-tenant-profile", store.tenantId],
    { tags: [tenantTag(store.tenantId)], revalidate: 300 },
  )();
  const needAms = !tenant?.email || !tenant?.phone;
  const ams = needAms ? await storeInfo() : null;
  return {
    name: store.name,
    description: tenant?.description ?? "",
    email: tenant?.email || ams?.email || "",
    phone: tenant?.phone || ams?.phone || "",
    address: ams?.address ?? "",
  };
});
