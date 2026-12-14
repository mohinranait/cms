import "server-only";
import { db } from "@/prisma/db";

export interface StoreDomain {
  id: string;
  hostname: string;
  isPrimary: boolean;
  verificationToken: string;
  verifiedAt: Date | null;
}

export async function listDomains(tenantId: string): Promise<StoreDomain[]> {
  const rows = await db.orm.public.Domain.where({ tenantId }).all();
  return rows
    .map((d) => ({
      id: d.id,
      hostname: d.hostname,
      isPrimary: d.isPrimary,
      verificationToken: d.verificationToken,
      verifiedAt: d.verifiedAt,
    }))
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.hostname.localeCompare(b.hostname));
}
