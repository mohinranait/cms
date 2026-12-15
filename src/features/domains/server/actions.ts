"use server";

import { resolveTxt } from "node:dns/promises";
import { refresh } from "next/cache";
import { db } from "@/prisma/db";
import { randomToken } from "@/lib/crypto";
import { type FormState, formValues, zodFormError } from "@/lib/form-state";
import { isOwner, requireStore } from "@/features/stores/server/queries";
import { OWNER_ONLY } from "@/features/stores/permissions";
import { invalidateHosts, invalidateStore } from "@/features/storefront/server/cache";
import { isAdminHost, rootDomain } from "@/features/storefront/hosts";
import { addDomainSchema, verificationRecordName } from "../schemas";

export async function addDomainAction(
  slug: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { store } = await requireStore(slug);
  if (!isOwner(store)) return OWNER_ONLY;
  const parsed = addDomainSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData);
  const { hostname } = parsed.data;

  const root = rootDomain().split(":")[0];
  if (isAdminHost(hostname) || hostname === root || hostname.endsWith(`.${root}`)) {
    return { fieldErrors: { hostname: ["This domain belongs to the platform"] }, values: formValues(formData) };
  }
  if (await db.orm.public.Domain.where({ hostname }).first()) {
    return {
      fieldErrors: { hostname: ["This domain is already connected to a store"] },
      values: formValues(formData),
    };
  }

  const isFirst = !(await db.orm.public.Domain.where({ tenantId: store.id }).first());
  await db.orm.public.Domain.create({
    tenantId: store.id,
    hostname,
    isPrimary: isFirst,
    verificationToken: `akaar-verify=${randomToken(16)}`,
  });

  refresh();
  return { success: `${hostname} added. Add the DNS records below, then verify.` };
}

export type DomainActionResult = { ok: true; message: string } | { ok: false; error: string };

async function ownDomain(slug: string, domainId: string) {
  const { store } = await requireStore(slug);
  if (!isOwner(store)) throw new Error(OWNER_ONLY.error);
  const domain = await db.orm.public.Domain.where({ id: domainId, tenantId: store.id }).first();
  if (!domain) throw new Error("Domain not found");
  return { store, domain };
}

/** Looks up the TXT record and marks the domain verified when it matches. */
export async function verifyDomainAction(slug: string, domainId: string): Promise<DomainActionResult> {
  const { store, domain } = await ownDomain(slug, domainId);

  let records: string[] = [];
  try {
    records = (await resolveTxt(verificationRecordName(domain.hostname))).map((r) => r.join(""));
  } catch {
    records = [];
  }
  if (!records.includes(domain.verificationToken)) {
    return {
      ok: false,
      error: records.length
        ? "The TXT record was found but its value doesn't match."
        : "No TXT record found yet. DNS changes can take up to a few hours.",
    };
  }

  await db.orm.public.Domain.where({ id: domain.id }).update({ verifiedAt: new Date() });
  invalidateHosts();
  invalidateStore(store.id);
  refresh();
  return { ok: true, message: `${domain.hostname} is verified` };
}

export async function makePrimaryDomainAction(slug: string, domainId: string): Promise<DomainActionResult> {
  const { store, domain } = await ownDomain(slug, domainId);
  await db.transaction(async (tx) => {
    await tx.orm.public.Domain.where({ tenantId: store.id, isPrimary: true }).updateAll({ isPrimary: false });
    await tx.orm.public.Domain.where({ id: domain.id }).updateAll({ isPrimary: true });
  });
  invalidateStore(store.id);
  refresh();
  return { ok: true, message: `${domain.hostname} is now the primary domain` };
}

export async function removeDomainAction(slug: string, domainId: string): Promise<DomainActionResult> {
  const { store, domain } = await ownDomain(slug, domainId);
  await db.orm.public.Domain.where({ id: domain.id }).delete();
  invalidateHosts();
  invalidateStore(store.id);
  refresh();
  return { ok: true, message: `${domain.hostname} removed` };
}
