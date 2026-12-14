import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/prisma/db";
import { decrypt } from "@/lib/crypto";
import { requireUser } from "@/features/auth/server/session";
import type { AmsCredentials } from "@/services/ams/client";
import type { StoreDetails, StoreSummary } from "../types";

/** Stores the user is a member of, alphabetically. */
export async function listStoresForUser(userId: string): Promise<StoreSummary[]> {
  const db = await getDb();
  const memberships = await db.orm.public.StoreMember.where({ userId }).all();
  const tenants = await Promise.all(
    memberships.map((m) => db.orm.public.Tenant.where({ id: m.tenantId }).first()),
  );

  return memberships
    .flatMap((m, i) => {
      const t = tenants[i];
      return t ? [{ id: t.id, slug: t.slug, name: t.name, status: t.status, role: m.role }] : [];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The store with this slug if the user is a member of it, else null. */
export async function getStoreForUser(
  userId: string,
  slug: string,
): Promise<StoreDetails | null> {
  const db = await getDb();
  const tenant = await db.orm.public.Tenant.where({ slug }).first();
  if (!tenant) return null;

  const member = await db.orm.public.StoreMember.where({ tenantId: tenant.id, userId }).first();
  if (!member) return null;

  const s = await db.orm.public.TenantSettings.where({ tenantId: tenant.id }).first();
  return {
    id: tenant.id,
    slug: tenant.slug,
    name: tenant.name,
    status: tenant.status,
    role: member.role,
    settings: s && {
      amsBaseUrl: s.amsBaseUrl,
      amsPublicKey: s.amsPublicKey,
      hasAmsPrivateKey: !!s.amsPrivateKeyEnc,
      amsConnectedAt: s.amsConnectedAt,
    },
  };
}

/**
 * The signed-in user and the store from the URL. Redirects to /login when
 * signed out and 404s when the store doesn't exist or isn't theirs.
 * Deduplicated per request.
 */
export const requireStore = cache(async (slug: string) => {
  const user = await requireUser();
  const store = await getStoreForUser(user.id, slug);
  if (!store) notFound();
  return { user, store };
});

/** Decrypted AMS keys of a store, or null when not configured. Server only. */
export async function getAmsCredentials(tenantId: string): Promise<AmsCredentials | null> {
  const db = await getDb();
  const s = await db.orm.public.TenantSettings.where({ tenantId }).first();
  if (!s?.amsPublicKey) return null;
  return {
    baseUrl: s.amsBaseUrl,
    publicKey: s.amsPublicKey,
    privateKey: s.amsPrivateKeyEnc ? decrypt(s.amsPrivateKeyEnc) : undefined,
  };
}
