"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import { encrypt } from "@/lib/crypto";
import { env } from "@/lib/env";
import { type FormState, formValues, zodFormError } from "@/lib/form-state";
import { requireUser } from "@/features/auth/server/session";
import { testAmsConnection } from "@/services/ams/connection";
import { amsSettingsSchema, createStoreSchema } from "../schemas";
import { getAmsCredentials, requireStore } from "./queries";
import { invalidateStore } from "@/features/storefront/server/cache";

export async function createStoreAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  const parsed = createStoreSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData);
  const { name, slug } = parsed.data;

  if (await db.orm.public.Tenant.where({ slug }).first()) {
    return {
      fieldErrors: { slug: ["This store URL is already taken"] },
      values: formValues(formData),
    };
  }

  await db.transaction(async (tx) => {
    const tenant = await tx.orm.public.Tenant.create({ name, slug });
    await tx.orm.public.StoreMember.create({ tenantId: tenant.id, userId: user.id });
    await tx.orm.public.TenantSettings.create({
      tenantId: tenant.id,
      amsBaseUrl: env.AMS_DEFAULT_BASE_URL,
    });
  });

  // Every store starts by choosing a theme.
  redirect(`/admin/${slug}/theme`);
}

/**
 * Saves the store's AMS keys, then tests them. The keys are saved even when
 * the test fails, so the owner can fix them later.
 */
export async function saveAmsSettingsAction(
  slug: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { store } = await requireStore(slug);

  const parsed = amsSettingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, ["amsPrivateKey"]);
  const { amsBaseUrl, amsPublicKey, amsPrivateKey } = parsed.data;

  const existing = await getAmsCredentials(store.id);
  const privateKey = amsPrivateKey || existing?.privateKey;

  const result = await testAmsConnection({ baseUrl: amsBaseUrl, publicKey: amsPublicKey, privateKey });

  await db.orm.public.TenantSettings.where({ tenantId: store.id }).update({
    amsBaseUrl,
    amsPublicKey,
    ...(amsPrivateKey ? { amsPrivateKeyEnc: encrypt(amsPrivateKey) } : {}),
    amsConnectedAt: result.ok ? new Date() : null,
  });

  invalidateStore(store.id);
  refresh();

  if (result.ok === false) {
    return {
      error: `Saved, but the connection test failed: ${result.error}`,
      values: formValues(formData, ["amsPrivateKey"]),
    };
  }
  return {
    success: result.businessName
      ? `Connected to "${result.businessName}"`
      : "Connected to AMS",
  };
}
