import type { Settings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Category } from "@glossyglow/types/category.type";
import Link from "next/link";
import { fetchData } from "@glossyglow/lib/fetch-data";
import ScrollToTopButton from "../ScrollToTopButton";
import MessagingButton from "./MessagingButton";
import Image from "next/image";
import sslImage from "@public/assets/images/ssl.png";
import FooterSection from "./FooterSection";
import { excludeCategoryProperties } from "@glossyglow/utils/helpers";
const Footer = async () => {

  const [categoriesRes, settingRes, translationRes] = await Promise.allSettled([
    fetchData<ApiResponse<Category[]>>({ api: `categories?${excludeCategoryProperties().toString()}` }),
    fetchData<ApiResponse<Settings>>({ api: "info/basic" }),
    fetchData<ApiResponse<Translations>>({ api: "translations" }),
  ]);

  const categories =
    categoriesRes.status === "fulfilled" ? categoriesRes.value?.data || [] : [];

  const settings = settingRes.status === "fulfilled" ? settingRes.value?.data || ({} as Settings) : ({} as Settings);
  const translations =
    translationRes.status === "fulfilled" ? translationRes.value?.data || {} : {};

  return (
    <footer
      className="footer pt-16 py-5"
      style={{
        backgroundColor: settings?.colors?.primary,
        color: settings?.colors?.secondary_text,
      }}
    >
      <div className="container">

      <FooterSection settings={settings} translations={translations} categories={categories} />

        <div className="relative">
          <Image
            src={"/assets/footer-shape.png"}
            width={1200}
            height={100}
            alt="Shape"
            className="w-full absolute"
          />

          {settings?.footer_branding_section ? (
            <div className="flex justify-between items-center py-4 mt-4">
              <div className="w-1/2 flex flex-col md:flex-row items-center gap-1 text-center">
                <p className=" text-sm/6 font-light flex flex-wrap gap-1 justify-center">
                  &copy; {new Date().getFullYear()}, All Rights Reserved By{" "}
                  <Link href="/">{settings?.name}</Link> | Powered by
                  <Link
                    href="https://amarsolution.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold"
                  >
                    AmarSolution
                  </Link>
                  {/* <SocialIcon
                href={"https://amarsolution.com/"}
                icon={"/assets/icons/amarsolution-logo.png"}
                iconClass={
                  "w-auto h-[25px] transition delay-150 duration-300 ease-in-out hover:-translate-1 hover:scale-105"
                }
              /> */}
                </p>
              </div>
              <div className="w-1/2">
                <Image
                  src={sslImage}
                  alt="no-image"
                  className="object-contain"
                />
              </div>
            </div>
          ) : (
            <div className="flex justify-between items-center mt-4">
              <div className="w-full text-center">
                <p className="text-sm/6 font-light mt-4">
                  &copy; {new Date().getFullYear()}, All Rights Reserved By{" "}
                  <Link href="/" className="font-semibold" >{settings?.name}</Link>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      <ScrollToTopButton settings={settings} />

      <MessagingButton settings={settings} />
    </footer>
  );
};

export default Footer;
