import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/prisma/db";
import { decrypt } from "@/lib/crypto";
import { requireUser } from "@/features/auth/server/session";
import type { AmsCredentials } from "@/services/ams/client";
import { RESERVED_SLUGS, slugify } from "../schemas";
import type { StoreDetails, StoreOverview, StoreRole, StoreSummary } from "../types";

/** Stores the user is a member of, alphabetically. */
export async function listStoresForUser(userId: string): Promise<StoreSummary[]> {
  const db = await getDb();
  const memberships = await db.orm.public.StoreMember.where({ userId }).all();
  if (memberships.length === 0) return [];
  const tenants = await db.orm.public.Tenant.where((t) => t.id.in(memberships.map((m) => m.tenantId))).all();
  const roles = new Map(memberships.map((m) => [m.tenantId, m.role]));

  return tenants
    .map((t) => ({ id: t.id, slug: t.slug, name: t.name, status: t.status, role: roles.get(t.id) ?? "staff" }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Stores of the user with their setup progress, for the dashboard. */
export async function listStoreOverviews(userId: string): Promise<StoreOverview[]> {
  const db = await getDb();
  const memberships = await db.orm.public.StoreMember.where({ userId }).all();
  if (memberships.length === 0) return [];
  const ids = memberships.map((m) => m.tenantId);

  const [tenants, settings, themes, domains] = await Promise.all([
    db.orm.public.Tenant.where((t) => t.id.in(ids)).all(),
    db.orm.public.TenantSettings.where((s) => s.tenantId.in(ids)).all(),
    db.orm.public.ThemeConfig.where((c) => c.tenantId.in(ids)).all(),
    db.orm.public.Domain.where((d) => d.tenantId.in(ids)).all(),
  ]);
  const roles = new Map(memberships.map((m) => [m.tenantId, m.role]));

  return tenants
    .map((t): StoreOverview => {
      const verified = domains
        .filter((d) => d.tenantId === t.id && d.verifiedAt)
        .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
      return {
        id: t.id,
        slug: t.slug,
        name: t.name,
        status: t.status,
        role: roles.get(t.id) ?? "staff",
        description: t.description,
        amsConnected: !!settings.find((s) => s.tenantId === t.id)?.amsConnectedAt,
        themeKey: themes.find((c) => c.tenantId === t.id)?.themeKey ?? null,
        customDomain: verified[0]?.hostname ?? null,
        createdAt: t.createdAt,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The store with this slug if the user is a member of it, else null. */
export async function getStoreForUser(userId: string, slug: string): Promise<StoreDetails | null> {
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
    description: tenant.description,
    contactEmail: tenant.contactEmail,
    contactPhone: tenant.contactPhone,
    country: tenant.country,
    currency: tenant.currency,
    timezone: tenant.timezone,
    createdAt: tenant.createdAt,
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
 * signed out and 404s when the store doesn't exist or isn't theirs, so other
 * users can't even learn that a store exists. Deduplicated per request.
 */
export const requireStore = cache(async (slug: string) => {
  const user = await requireUser();
  const store = await getStoreForUser(user.id, slug);
  if (!store) notFound();
  return { user, store };
});

/**
 * Whether the user may do owner-only things in the store: AMS keys, domains,
 * payments, store details and deletion. Staff manage content and design.
 */
export function isOwner(store: { role: StoreRole }): boolean {
  return store.role === "owner";
}

/**
 * A free slug based on `name`: "my-shop", else "my-shop-2", "my-shop-3", …
 * (the check-then-insert race is caught by the unique index on insert).
 */
export async function generateUniqueSlug(name: string): Promise<string> {
  let base = slugify(name);
  if (base.length < 3) base = `store-${base}`.replace(/-+$/, "");
  if (RESERVED_SLUGS.has(base)) base = `${base}-store`;
  base = base.slice(0, 36).replace(/-+$/, "");

  const db = await getDb();
  const taken = new Set(
    (await db.orm.public.Tenant.where((t) => t.slug.like(`${base}%`)).all()).map((t) => t.slug),
  );
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) {
    const candidate = `${base}-${n}`;
    if (!taken.has(candidate)) return candidate;
  }
}

export async function isSlugTaken(slug: string): Promise<boolean> {
  const db = await getDb();
  return !!(await db.orm.public.Tenant.where({ slug }).first());
}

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
