


// ** Import Components
import Footer from "@basic/components/footer";
import CheckConnection from "@basic/components/CheckConnection";
import Header from "@basic/components/navigation/header";
import CartTray from "@basic/components/elements/CartTray";


import Cart from "@basic/components/side-drawers/Cart";
import ProductSelect from "@basic/components/side-drawers/ProductSelect";
import PersistUser from "@basic/components/utility/PersistUser";
import GlobalLoader from "@basic/components/utility/GlobalLoader";
import { fetchData } from "@basic/lib/fetch-data";
import VideoPlayerModal from "@basic/components/modals/VideoPlayerModal";
import SizeChangeModal from "@basic/components/modals/SizeChangeModal";
import type { ApiResponse, SiteSettings } from "@basic/types";
import { getStorefront } from "@/themes/shared/store-config";
import type { Metadata } from "next";

export const generateMetadata = async (): Promise<Metadata> => {
  const store = await getStorefront();
  let settings: SiteSettings = {};
  let appName = "";
  let favicon = "/favicon.ico";

  try {
    const settingsRes = await fetchData<ApiResponse<SiteSettings>>({
      api: `info/basic`,
    });

    settings = settingsRes?.data || {};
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
    settings?.seo?.meta_description?.trim()?.length > 0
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

    // The default icon lives in public/, not app/: an app/favicon.ico would add
    // its own <link rel="icon"> that browsers pick over this one.
    icons: {
      icon: [{ url: favicon || `/favicon.ico` }],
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



export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const settingsRes = await fetchData<ApiResponse<SiteSettings>>({
    api: `info/basic`,
  });
  const settings: SiteSettings = settingsRes?.data || {};

  return (
    <>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main
          className={`flex-grow ${
            settings?.offer_massage
              ? "pt-[89px] md:pt-[157px]"
              : "pt-[57px] md:pt-[113px]"
          } `}
        >
          <CheckConnection>{children}</CheckConnection>
        </main>
        <Footer />
      </div>

      <CartTray />
      <Cart />
      <ProductSelect />
      <SizeChangeModal />
      <VideoPlayerModal />
      <PersistUser />
      <GlobalLoader />
    </>
  );
}
