import type { ReactNode } from "react";
import type { ApiResponse } from "@glossyglow/types/api.type";
import { getStorefront } from "@/themes/shared/store-config";
import type { Settings } from "@glossyglow/types/settings.type";



// ** Import Components
import Footer from "@glossyglow/components/footer";
import CheckConnection from "@glossyglow/components/CheckConnection";
import Header from "@glossyglow/components/navigation/header";


import { fetchData } from "@glossyglow/lib/fetch-data";
import dynamic from "next/dynamic";


const MobileNavigationMenu = dynamic(() => import("@glossyglow/components/navigation/mobile/MobileNavigation")) ;
const Cart = dynamic(() => import("@glossyglow/components/side-drawers/Cart"));
const ProductSelect = dynamic(() => import("@glossyglow/components/side-drawers/ProductSelect"));
const PersistUser = dynamic(() => import("@glossyglow/components/utility/PersistUser"));
const GlobalLoader = dynamic(() => import("@glossyglow/components/utility/GlobalLoader"));
const VideoPlayerModal = dynamic(() => import("@glossyglow/components/modals/VideoPlayerModal"));
const SizeChangeModal = dynamic(() => import("@glossyglow/components/modals/SizeChangeModal"));
const BuyXGetYModal = dynamic(() => import("@glossyglow/components/modals/BuyXGetYModal"));
const PromotionSync = dynamic(() => import("@glossyglow/components/utility/PromotionSync"));

export const generateMetadata = async () => {
  const store = await getStorefront();
  let settings = {} as Settings;
  let appName = "";
  let favicon = "/favicon.ico";

  try {
    const settingsRes = await fetchData<ApiResponse<Settings>>({
      api: `info/basic`,
    });

    settings = settingsRes?.data || ({} as Settings);
    appName = settings?.name?.trim();
    favicon = settings?.favicon;
  } catch (error) {
    console.log(error);
  }

  const fallbackSuffix = "Your Trusted Online Store for Best Deals & More";
  const finalBaseName =
    appName && appName.length > 0 ? appName : fallbackSuffix;

  const finalTitle = settings?.seo?.meta_title
    ? `${finalBaseName} - ${settings.seo.meta_title}`
    : `${finalBaseName} - ${fallbackSuffix}`;

  const fallbackDescription =
    `Shop quality products at great prices at ${finalBaseName}. ` +
    `Discover trending items, fast delivery, secure checkout and an unmatched online shopping experience.`;

  const finalDescription =
    (settings?.seo?.meta_description?.trim()?.length ?? 0) > 0
      ? settings.seo.meta_description
      : fallbackDescription;
  return {
    title: {
      default: finalTitle,
      template: `%s || ${finalTitle}`,
    },

    description: finalDescription,

    applicationName: finalBaseName,

    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url: `/`,
      siteName: finalBaseName,
      type: "website",
    },

    icons: {
      icon: favicon || "/favicon.ico",
      shortcut: favicon || "/favicon.ico",
      apple: favicon || "/favicon.ico",
    },

    metadataBase: new URL(store.siteUrl),

    alternates: {
      canonical: `/`,
    },

    verification: {
      google: settings.google_site_verification,
      other: {
        "facebook-domain-verification": settings.fb_domain_verification,
        "google-adsense-account": settings.google_adsense_verification,
      },
    },
  };
};



export default async function MainLayout({ children }: { children: ReactNode }) {
  // const settingsRes = await fetchData({
  //   api: `info/basic`,
  //   locale: params?.locale,
  // });
  // const settings = settingsRes?.data || {};

  return (
    <>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main
          className={`flex-grow pt-[124px] sm:pt-[122px] lg:pt-[170px] `}
        >
          {/* pt-[89px]  lg:pt-[170px] */}
          <CheckConnection>{children}</CheckConnection>
        </main>
        <Footer />
      </div>

      {/* <CartTray /> */}
      <Cart />
      <MobileNavigationMenu />
      <ProductSelect />
      <SizeChangeModal />
      <VideoPlayerModal />
      <PromotionSync />
      <BuyXGetYModal />
      <PersistUser />
      <GlobalLoader />
    </>
  );
}
