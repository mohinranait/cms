import type { Translations } from "@glossyglow/types/translation.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { ApiResponse } from "@glossyglow/types/api.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import { Sections } from "@glossyglow/sections";
import Popup from "@glossyglow/sections/home/PopupLazy";
import { getStorefront } from "@/themes/shared/store-config";
import { headingColor } from "@/themes/shared/theme-colors";

/** Home page: the sections arranged in the theme editor. */
export default async function Home() {
  const [store, settingsRes, translationsRes] = await Promise.all([
    getStorefront(),
    fetchData<ApiResponse<Settings>>({ api: `info/basic` }),
    fetchData<ApiResponse<Translations>>({ api: "translations" }),
  ]);
  const settings = settingsRes?.data || ({} as Settings);
  const translations: Translations = translationsRes?.data || {};

  return (
    <div>
      <h1 className="sr-only">{settings?.seo?.meta_title || settings?.name || "Online Store"}</h1>
      <Sections
        sections={store.theme.home}
        preview={store.preview}
        ctx={{ settings, translations, headingColor: headingColor(settings, store.theme.settings) }}
      />
      {!store.preview && <Popup popup={settings?.popup} />}
    </div>
  );
}
