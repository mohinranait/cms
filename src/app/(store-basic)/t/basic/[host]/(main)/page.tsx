import { fetchData } from "@basic/lib/fetch-data";
import { getStorefront } from "@/themes/shared/store-config";
import { headingColor } from "@/themes/shared/theme-colors";
import { Sections } from "@basic/sections";
import Popup from "@basic/sections/home/PopupClient";
import type { ApiResponse, SiteSettings, Translations } from "@basic/types";

/** Home page: the sections arranged in the theme editor. */
export default async function Home() {
  const [store, settingsRes, transRes] = await Promise.all([
    getStorefront(),
    fetchData<ApiResponse<SiteSettings>>({ api: `info/basic` }),
    fetchData<ApiResponse<Translations>>({ api: "translations" }),
  ]);

  const settings: SiteSettings = settingsRes?.data || {};
  const translations: Translations = transRes?.data || {};
  const theme = store.theme.settings;

  return (
    <>
      <Sections
        sections={store.theme.home}
        preview={store.preview}
        ctx={{
          settings,
          translations,
          theme,
          headingColor: headingColor(settings, theme),
        }}
      />
      {!store.preview && <Popup popup={settings?.popup} />}
    </>
  );
}
