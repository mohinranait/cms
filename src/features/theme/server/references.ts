import "server-only";
import { listSliders } from "@/features/sliders/server/queries";
import { getAmsCredentials } from "@/features/stores/server/queries";
import { amsFetch } from "@/services/ams/client";
import type { ReferenceOptions } from "../types";

interface AmsCategory {
  id?: number | string;
  category_name?: string;
  child_categories?: AmsCategory[];
}

/** Categories from AMS, flattened with sub categories indented. */
async function loadCategories(tenantId: string) {
  const creds = await getAmsCredentials(tenantId);
  if (!creds) return [];
  try {
    const res = await amsFetch<{ data?: AmsCategory[] | { data?: AmsCategory[] } }>(
      creds,
      "categories?no_child=0&per_page=500",
    );
    const list = Array.isArray(res?.data) ? res.data : (res?.data?.data ?? []);
    const out: { value: string; label: string }[] = [];
    const walk = (items: AmsCategory[], depth: number) => {
      for (const c of items) {
        if (c?.id == null) continue;
        out.push({ value: String(c.id), label: `${"— ".repeat(depth)}${c.category_name ?? c.id}` });
        if (c.child_categories?.length) walk(c.child_categories, depth + 1);
      }
    };
    walk(list, 0);
    return out;
  } catch {
    return [];
  }
}

/** Options for reference fields in the theme editor. */
export async function loadReferenceOptions(tenantId: string): Promise<ReferenceOptions> {
  const [sliders, categories] = await Promise.all([listSliders(tenantId), loadCategories(tenantId)]);
  return {
    slider: sliders.map((s) => ({ value: s.id, label: `${s.name} (${s.slideCount} slides)` })),
    category: categories,
  };
}
