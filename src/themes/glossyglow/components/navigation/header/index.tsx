import type { Translations } from "@glossyglow/types/translation.type";
import type { Category } from "@glossyglow/types/category.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { ApiResponse, PaginatedResponse } from "@glossyglow/types/api.type";
// import CategoriesNav from "./CategoriesNav";

import { fetchData } from "@glossyglow/lib/fetch-data";
import MainNav from "./main-nav";
import TopBar from "./TopBar";
import CategoriesMegaMenu from "./CategoriesMegaMenu";
import { excludeCategoryProperties } from "@glossyglow/utils/helpers";

const Header = async () => {

  const url = `categories?no_child=0&${excludeCategoryProperties().toString()}`;
  // console.log(url);
  
  const [settingsRes, categoriesRes] = await Promise.allSettled([
    fetchData<ApiResponse<Settings>>({ api: `info/basic` }),
    fetchData<PaginatedResponse<Category>>({ api: url }),
  ]);

  const settings =
    settingsRes.status === "fulfilled"
      ? settingsRes.value?.data || ({} as Settings)
      : ({} as Settings);
  const categories =
    categoriesRes.status === "fulfilled" ? categoriesRes.value?.data || [] : [];
    // console.log({categories})
  return (
    <>
      <header className="header fixed z-30 w-full">
        <TopBar settings={settings} />
        <MainNav settings={settings} categories={categories} />
        <CategoriesMegaMenu settings={settings} categories={categories} />
      </header>
    </>
  );
};

export default Header;
