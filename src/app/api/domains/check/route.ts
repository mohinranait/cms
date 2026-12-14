import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { normalizeHost, subdomainSlug } from "@/features/storefront/hosts";

/**
 * TLS "ask" endpoint for the reverse proxy (Caddy on-demand TLS):
 * GET /api/domains/check?domain=shop.example.com → 200 if we serve that host,
 * 404 otherwise, so certificates are only issued for real stores.
 */
export async function GET(request: Request) {
  const domain = normalizeHost(new URL(request.url).searchParams.get("domain") ?? "");
  if (!domain) return new NextResponse(null, { status: 400 });

  const slug = subdomainSlug(domain);
  const ok = slug
    ? !!(await db.orm.public.Tenant.where({ slug }).first())
    : !!(await db.orm.public.Domain.where({ hostname: domain }).first())?.verifiedAt;

  return new NextResponse(null, { status: ok ? 200 : 404 });
}
