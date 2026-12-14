import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import "@glossyglow/styles.css";
import "react-toastify/dist/ReactToastify.css";
import "rc-slider/assets/index.css";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";

import { Suspense } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { DM_Sans, Urbanist } from "next/font/google";
import ReduxProvider from "@glossyglow/store/ReduxProvider";
import ServerDataProvider from "@glossyglow/components/utility/ServerDataProvider";
import AffiliateRefCapture from "@glossyglow/components/utility/AffiliateRefCapture";
import { fetchData } from "@glossyglow/lib/fetch-data";
import { getStorefront, toPublicConfig } from "@/features/storefront/server/context";
import { StoreConfigProvider } from "@/themes/shared/store-config-client";
import { PreviewBridge } from "@/themes/shared/PreviewBridge";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const settingsRes = await fetchData<ApiResponse<Settings>>({ api: `info/basic` });
  const favicon = settingsRes?.data?.favicon?.trim() || "/favicon.ico";
  return { icons: { icon: favicon, shortcut: favicon, apple: favicon } };
}

/** Root layout of stores using the Glossy Glow theme. */
export default async function GlossyGlowRootLayout({ children }: { children: ReactNode }) {
  const store = await getStorefront();
  const locale = await getLocale();

  if (store.status === "suspended") {
    return (
      <html lang={locale}>
        <body className="flex min-h-screen items-center justify-center p-6 text-center">
          <div>
            <h1 className="text-2xl font-semibold">{store.name}</h1>
            <p className="mt-2 text-gray-500">This store is currently unavailable.</p>
          </div>
        </body>
      </html>
    );
  }

  const [settingsRes, translationsRes] = await Promise.all([
    fetchData<ApiResponse<Settings>>({ api: `info/basic` }),
    fetchData<ApiResponse<Translations>>({ api: `translations` }),
  ]);
  const settings = settingsRes?.data || ({} as Settings);
  const translations: Translations = translationsRes?.data || {};

  return (
    <html lang={locale} className={`${dmSans.variable} ${urbanist.variable}`}>
      <body
        style={
          {
            "--color-primary": settings?.colors?.primary,
            "--color-primary-text": settings?.colors?.primary_text,
            "--color-secondary": settings?.colors?.secondary,
            "--color-secondary-text": settings?.colors?.secondary_text,
          } as CSSProperties
        }
      >
        <StoreConfigProvider config={toPublicConfig(store)}>
          <NextIntlClientProvider>
            <ReduxProvider settings={settings} translations={translations}>
              {children}
              <ServerDataProvider />
              <Suspense fallback={null}>
                <AffiliateRefCapture />
              </Suspense>
            </ReduxProvider>
          </NextIntlClientProvider>
          {store.preview && <PreviewBridge />}
        </StoreConfigProvider>
      </body>
    </html>
  );
}
