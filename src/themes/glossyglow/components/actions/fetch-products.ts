"use server";
import { getStorefront } from "@/themes/shared/store-config";

import { getLocale } from "next-intl/server";
import type { PaginatedResponse } from "@glossyglow/types/api.type";
import type { Product } from "@glossyglow/types/product.type";

export async function fetchProducts(
  page: number,
  config: { api: string; locale?: string; revalidate?: number }
): Promise<(Partial<PaginatedResponse<Product>> & { status?: number }) | null> {
  const store = await getStorefront();
  const apiPath = `${store.ams.baseUrl}/${config?.api}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000); // 30s timeout

    const response = await fetch(apiPath, {
      signal: controller.signal,
      next: { revalidate: config?.revalidate ?? 3600 },
      headers: {
        AmsPublickey: store.ams.publicKey,
        lang: config?.locale || (await getLocale()),
      },
    });

    clearTimeout(timeout);

    // ✅ Actual 404 (page end case for infinite scroll)
    if (response.status === 404) return { status: 404 };

    // ❗ Other API error
    if (!response.ok) {
      console.error(`API ERROR: ${apiPath}`, response.status);
      return null;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`FETCH FAIL: ${apiPath}`, error instanceof Error ? error.message : error);
    return null;
  }
}