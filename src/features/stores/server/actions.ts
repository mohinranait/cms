"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import { encrypt } from "@/lib/crypto";
import { env } from "@/lib/env";
import { type FormState, formValues, zodFormError } from "@/lib/form-state";
import { rateLimit, rateLimitMessage } from "@/lib/rate-limit";
import { requireUser } from "@/features/auth/server/session";
import { invalidateHosts, invalidateStore } from "@/features/storefront/server/cache";
import { testAmsConnection } from "@/services/ams/connection";
import { OWNER_ONLY } from "../permissions";
import { amsSettingsSchema, createStoreSchema, deleteStoreSchema, storeDetailsSchema } from "../schemas";
import { generateUniqueSlug, getAmsCredentials, isOwner, isSlugTaken, requireStore } from "./queries";

/** Postgres unique violation (another store took the slug meanwhile). */
function isUniqueViolation(err: unknown): boolean {
  return JSON.stringify(err, Object.getOwnPropertyNames(err ?? {})).includes("23505");
}

export async function createStoreAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();

  const limit = rateLimit(`create-store:${user.id}`, 10, 60 * 60);
  if (!limit.ok) return { error: rateLimitMessage(limit), values: formValues(formData) };

  const parsed = createStoreSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData);
  const { slug: wanted, ...details } = parsed.data;

  if (wanted && (await isSlugTaken(wanted))) {
    const suggestion = await generateUniqueSlug(wanted);
    return {
      fieldErrors: { slug: [`This store URL is taken. Try "${suggestion}".`] },
      values: formValues(formData),
    };
  }
  const slug = wanted || (await generateUniqueSlug(details.name));

  try {
    await db.transaction(async (tx) => {
      const tenant = await tx.orm.public.Tenant.create({ ...details, slug });
      await tx.orm.public.StoreMember.create({ tenantId: tenant.id, userId: user.id, role: "owner" });
      await tx.orm.public.TenantSettings.create({ tenantId: tenant.id, amsBaseUrl: env.AMS_DEFAULT_BASE_URL });
    });
  } catch (err) {
    if (!isUniqueViolation(err)) throw err;
    return {
      fieldErrors: { slug: ["This store URL was just taken. Please try another."] },
      values: formValues(formData),
    };
  }

  invalidateHosts();
  // Every store starts by choosing a theme.
  redirect(`/admin/${slug}/theme`);
}

export async function updateStoreAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { store } = await requireStore(slug);
  if (!isOwner(store)) return OWNER_ONLY;

  const parsed = storeDetailsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData);

  await db.orm.public.Tenant.where({ id: store.id }).update(parsed.data);
  invalidateStore(store.id);
  refresh();
  // Echo the saved values: React resets the form after the action, and the
  // inputs' defaults must already be the new values.
  return { success: "Store details saved.", values: formValues(formData) };
}

/** Deletes the store and everything in the CMS that belongs to it (not AMS data). */
export async function deleteStoreAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { store } = await requireStore(slug);
  if (!isOwner(store)) return OWNER_ONLY;

  const parsed = deleteStoreSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success || parsed.data.confirm !== store.slug) {
    return { fieldErrors: { confirm: [`Type ${store.slug} to confirm`] } };
  }

  // Child rows (members, settings, theme, domains, media, sliders) cascade.
  await db.orm.public.Tenant.where({ id: store.id }).delete();
  invalidateStore(store.id);
  invalidateHosts();
  redirect("/admin?deleted=1");
}

/**
 * Saves the store's AMS keys, then tests them. The keys are saved even when
 * the test fails, so the owner can fix them later.
 */
export async function saveAmsSettingsAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { store } = await requireStore(slug);
  if (!isOwner(store)) return OWNER_ONLY;

  const parsed = amsSettingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, ["amsPrivateKey"]);
  const { amsBaseUrl, amsPublicKey, amsPrivateKey } = parsed.data;

  const limit = rateLimit(`ams-test:${store.id}`, 10, 5 * 60);
  if (!limit.ok) return { error: rateLimitMessage(limit), values: formValues(formData, ["amsPrivateKey"]) };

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
    success: result.businessName ? `Connected to "${result.businessName}"` : "Connected to AMS",
  };
}
