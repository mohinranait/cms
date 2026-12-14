import { applyThemeColors } from "@/themes/shared/theme-colors";
import { tenantTag } from "@/features/storefront/server/cache";
import { getStorefront } from "@/themes/shared/store-config";
import { cache } from "react";
import { getLocale } from "next-intl/server";
import type { ApiResponse } from "@glossyglow/types/api.type";

// React cache use for duplicate request prevention
export interface FetchDataConfig {
  api: string;
  locale?: string;
  revalidate?: number;
}

export interface FetchDataResult<R> {
  data: R | null;
  status: number;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const performFetch = async (
  api: string,
  locale: string,
  revalidate: number,
  retry: number
): Promise<FetchDataResult<unknown>> => {
  const store = await getStorefront();
  const apiPath = `${store.ams.baseUrl}/${api}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const res = await fetch(apiPath, {
      signal: controller.signal,
      next: { revalidate, tags: [tenantTag(store.tenantId)] },
      headers: {
        AmsPublickey: store.ams.publicKey,
        lang: locale,
      },
    });

    clearTimeout(timeout);

    if (!res.ok) {
      // Do not retry 404s; they are genuine missing resources and retrying wastes rate limit
      if (res.status !== 404 && retry > 0) {
        const retryAfterSec = Number(res.headers.get("retry-after"));
        const delayMs =
          Number.isFinite(retryAfterSec) && retryAfterSec > 0
            ? Math.min(retryAfterSec * 1000, 2000)
            : 400;
        await sleep(delayMs);
        return performFetch(api, locale, revalidate, retry - 1);
      }

      console.error(`Error fetching data from API (${res.status}): ${apiPath}`);
      return { data: null, status: res.status };
    }

    const json = await res.json();
    // Colors chosen in the theme editor override the ones set in AMS.
    if (api.startsWith("info/basic") && json?.data) {
      json.data = applyThemeColors(json.data, store.theme.settings);
    }
    return { data: json, status: res.status };
  } catch (error) {
    console.error(`Error fetching data from API: ${apiPath}`, error);

    if (retry > 0) {
      await sleep(300);
      return performFetch(api, locale, revalidate, retry - 1);
    }

    console.error(`FINAL FAIL: ${apiPath}`);
    return { data: null, status: 0 };
  }
};

// Key React.cache by primitive arguments so inline config objects across layouts/pages deduplicate
const cachedFetch = cache(
  async (api: string, locale: string, revalidate: number, retry: number) =>
    performFetch(api, locale, revalidate, retry)
);

/** Resolves with `{ data, status }` so callers can tell a real 404 from a transient API failure */
export async function fetchDataWithStatus<R = ApiResponse<unknown>>(
  config: FetchDataConfig,
  retry = 1
): Promise<FetchDataResult<R>> {
  const locale = config?.locale || (await getLocale());
  const revalidate = config.revalidate ?? 3600;
  return cachedFetch(
    config.api,
    locale,
    revalidate,
    retry
  ) as Promise<FetchDataResult<R>>;
}

/** Resolves with the API response, or `null` once the retry has failed too */
type FetchData = <R = ApiResponse<unknown>>(
  config: FetchDataConfig,
  retry?: number
) => Promise<R | null>;

export const fetchData: FetchData = async <R = ApiResponse<unknown>>(
  config: FetchDataConfig,
  retry = 1
): Promise<R | null> => {
  const result = await fetchDataWithStatus<R>(config, retry);
  return result.data;
};
