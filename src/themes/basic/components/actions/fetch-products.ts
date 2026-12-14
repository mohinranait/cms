"use server";

import { getLocale } from "next-intl/server";
import { getStorefront } from "@/themes/shared/store-config";
import { tenantTag } from "@/features/storefront/server/cache";
import type { FetchDataConfig } from "@basic/lib/fetch-data";
import type { PaginatedResponse, Product } from "@basic/types";

/** Server action that loads one page of products (404 = no more pages). */
export async function fetchProducts(
  page: number,
  config: FetchDataConfig,
): Promise<PaginatedResponse<Product> | { status: 404 } | null> {
  const store = await getStorefront();
  const apiPath = `${store.ams.baseUrl}/${config?.api}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000); // 30s timeout

    const response = await fetch(apiPath, {
      signal: controller.signal,
      next: { revalidate: config?.revalidate ?? 3600, tags: [tenantTag(store.tenantId)] },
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
    console.error(`FETCH FAIL: ${apiPath}`, error.message);
    return null;
  }
}