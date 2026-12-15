"use server";

import { refresh } from "next/cache";
import { db } from "@/prisma/db";
import { encrypt } from "@/lib/crypto";
import { type FormState, formValues, zodFormError } from "@/lib/form-state";
import { isOwner, requireStore } from "@/features/stores/server/queries";
import { OWNER_ONLY } from "@/features/stores/permissions";
import { invalidateStore } from "@/features/storefront/server/cache";
import { bkashSchema, sslczSchema } from "../schemas";

const SECRET_FIELDS = ["sslczStorePassword", "bkashAppSecret", "bkashPassword"];

export async function saveSslczAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { store } = await requireStore(slug);
  if (!isOwner(store)) return OWNER_ONLY;
  const parsed = sslczSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, SECRET_FIELDS);
  const { sslczStoreId, sslczStorePassword, sslczLive } = parsed.data;

  const current = await db.orm.public.TenantSettings.where({ tenantId: store.id }).first();
  if (sslczStoreId && !sslczStorePassword && !current?.sslczStorePasswordEnc) {
    return {
      fieldErrors: { sslczStorePassword: ["Enter the store password"] },
      values: formValues(formData, SECRET_FIELDS),
    };
  }

  await db.orm.public.TenantSettings.where({ tenantId: store.id }).update(
    sslczStoreId
      ? {
          sslczStoreId,
          sslczLive: sslczLive === "on",
          ...(sslczStorePassword ? { sslczStorePasswordEnc: encrypt(sslczStorePassword) } : {}),
        }
      : { sslczStoreId: null, sslczStorePasswordEnc: null, sslczLive: false },
  );
  invalidateStore(store.id);
  refresh();
  return { success: sslczStoreId ? "SSLCommerz saved" : "SSLCommerz turned off" };
}

export async function saveBkashAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { store } = await requireStore(slug);
  if (!isOwner(store)) return OWNER_ONLY;
  const parsed = bkashSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, SECRET_FIELDS);
  const { bkashBaseUrl, bkashAppKey, bkashAppSecret, bkashUsername, bkashPassword } = parsed.data;

  if (!bkashAppKey) {
    await db.orm.public.TenantSettings.where({ tenantId: store.id }).update({
      bkashBaseUrl: null,
      bkashAppKey: null,
      bkashAppSecretEnc: null,
      bkashUsername: null,
      bkashPasswordEnc: null,
    });
    invalidateStore(store.id);
    refresh();
    return { success: "bKash turned off" };
  }

  const current = await db.orm.public.TenantSettings.where({ tenantId: store.id }).first();
  const fieldErrors: Record<string, string[]> = {};
  if (!bkashBaseUrl) fieldErrors.bkashBaseUrl = ["Enter the bKash API URL"];
  if (!bkashUsername) fieldErrors.bkashUsername = ["Enter the username"];
  if (!bkashAppSecret && !current?.bkashAppSecretEnc) fieldErrors.bkashAppSecret = ["Enter the app secret"];
  if (!bkashPassword && !current?.bkashPasswordEnc) fieldErrors.bkashPassword = ["Enter the password"];
  if (Object.keys(fieldErrors).length) return { fieldErrors, values: formValues(formData, SECRET_FIELDS) };

  await db.orm.public.TenantSettings.where({ tenantId: store.id }).update({
    bkashBaseUrl,
    bkashAppKey,
    bkashUsername,
    ...(bkashAppSecret ? { bkashAppSecretEnc: encrypt(bkashAppSecret) } : {}),
    ...(bkashPassword ? { bkashPasswordEnc: encrypt(bkashPassword) } : {}),
  });
  invalidateStore(store.id);
  refresh();
  return { success: "bKash saved" };
}
