import "@basic/styles.css";
import "react-toastify/dist/ReactToastify.css";
import "rc-slider/assets/index.css";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";

import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { preconnect } from "react-dom";
import ReduxProvider from "@basic/store/ReduxProvider";
import ServerDataProvider from "@basic/components/utility/ServerDataProvider";
import { fetchData } from "@basic/lib/fetch-data";
import { fontVariables } from "@basic/config/fonts";
import { getStorefront, toPublicConfig } from "@/features/storefront/server/context";
import { StoreConfigProvider } from "@/themes/shared/store-config-client";
import { PreviewBridge } from "@/themes/shared/PreviewBridge";
import type { ApiResponse, SiteSettings, Translations } from "@basic/types";

/** `https://cdn.example.com/a/b.png` -> `https://cdn.example.com` */
const getOrigin = (url?: string): string | null => {
  try {
    return url ? new URL(url).origin : null;
  } catch {
    return null;
  }
};

/** Root layout of every storefront (one per store host). */
export default async function StoreRootLayout({ children }: LayoutProps<"/t/basic/[host]">) {
  const store = await getStorefront();
  const locale = await getLocale();

  if (store.status === "suspended") {
    return (
      <html lang={locale}>
        <body className="flex min-h-screen items-center justify-center p-6 text-center font-sans">
          <div>
            <h1 className="text-2xl font-semibold">{store.name}</h1>
            <p className="mt-2 text-gray-500">This store is currently unavailable.</p>
          </div>
        </body>
      </html>
    );
  }

  // Same requests as ServerDataProvider (deduplicated), used to preload Redux
  // so server and client render the same settings and translations.
  const [settingsRes, translationRes] = await Promise.all([
    fetchData<ApiResponse<SiteSettings>>({ api: `info/basic` }),
    fetchData<ApiResponse<Translations>>({ api: `translations` }),
  ]);
  const settings: SiteSettings = settingsRes?.data || {};
  const translations: Translations = translationRes?.data || {};

  const mediaOrigin = getOrigin(settings?.logo);
  if (mediaOrigin) preconnect(mediaOrigin);

  return (
    <html lang={locale} className={fontVariables}>
      <body suppressHydrationWarning>
        <StoreConfigProvider config={toPublicConfig(store)}>
          <NextIntlClientProvider>
            <ReduxProvider settings={settings} translations={translations}>
              {children}
              <ServerDataProvider />
            </ReduxProvider>
          </NextIntlClientProvider>
          {store.preview && <PreviewBridge />}
        </StoreConfigProvider>
      </body>
    </html>
  );
}
