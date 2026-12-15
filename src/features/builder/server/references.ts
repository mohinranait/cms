import "server-only";
import { loadReferenceOptions } from "@/features/theme/server/references";
import { getAmsCredentials } from "@/features/stores/server/queries";
import { amsFetch } from "@/services/ams/client";
import type { References } from "../components/field-control";
import { listMenus, type PageSummary } from "./queries";

async function loadBrands(tenantId: string) {
  const creds = await getAmsCredentials(tenantId);
  if (!creds) return [];
  try {
    const res = await amsFetch<{ data?: unknown }>(creds, "brands?per_page=200");
    const raw = res?.data;
    const list = Array.isArray(raw) ? raw : raw && typeof raw === "object" && Array.isArray((raw as { data?: unknown }).data) ? (raw as { data: unknown[] }).data : [];
    return list
      .filter((b): b is Record<string, unknown> => !!b && typeof b === "object")
      .map((b) => ({ value: String(b.id ?? ""), label: String(b.brand_name ?? b.title ?? b.id ?? "") }))
      .filter((o) => o.value);
  } catch {
    return [];
  }
}

/** Options for reference and link fields in the page builder. */
export async function loadBuilderReferences(tenantId: string, pages: PageSummary[]): Promise<References> {
  const [base, brands, menus] = await Promise.all([loadReferenceOptions(tenantId), loadBrands(tenantId), listMenus(tenantId)]);
  const pageLinks = pages.filter((p) => p.kind !== "product" && p.kind !== "category").map((p) => ({ value: p.path, label: p.title }));
  return {
    slider: base.slider ?? [],
    category: base.category ?? [],
    brand: brands,
    menu: menus.map((m) => ({ value: m.handle, label: m.name })),
    page: pages.map((p) => ({ value: p.id, label: p.title })),
    links: [
      ...pageLinks,
      { value: "/shop?sort=new", label: "New arrivals" },
      { value: "/shop?sort=best_selling", label: "Best sellers" },
      ...(base.category ?? []).slice(0, 50).map((c) => ({ value: `/shop?category=${c.value}`, label: `Category: ${c.label.replace(/^(— )+/, "")}` })),
    ],
  };
}
