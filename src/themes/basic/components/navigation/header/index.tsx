// import CategoriesNav from "./CategoriesNav";

import { fetchData } from "@basic/lib/fetch-data";
import MainNav from "./main-nav";
import TopBar from "./TopBar";
import CategoriesMegaMenu from "./CategoriesMegaMenu";
import type { ApiResponse, Category, SiteSettings } from "@basic/types";
// import OfferSliderNav from "./offer-slider-nav";

const Header = async () => {
	const [settingsRes, categoriesRes] = await Promise.allSettled([
		fetchData<ApiResponse<SiteSettings>>({ api: `info/basic` }),
		fetchData<ApiResponse<Category[]>>({ api: "categories" }),
	]);

	const settings: SiteSettings =
		settingsRes.status === "fulfilled" ? settingsRes.value?.data || {} : {};
	const categories =
		categoriesRes.status === "fulfilled" ? categoriesRes.value?.data || [] : [];
	return (
		<>
			 <header className="header fixed z-30 w-full">
        {settings?.offer_massage && <TopBar settings={settings} />}
        <MainNav settings={settings} categories={categories} />
        <CategoriesMegaMenu settings={settings} categories={categories} />
        {/* <CategoriesNav categories={categories} settings={settings} /> */}
        {/* <OfferSliderNav /> */}
      </header>
		</>
	);
};

export default Header;
