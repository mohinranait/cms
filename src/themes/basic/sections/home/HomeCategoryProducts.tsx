import { sectionText, type SectionText } from "@/themes/shared/section-text";
import { headingColor } from "@/themes/shared/theme-colors";
import { getStorefront, themeSetting } from "@/themes/shared/store-config";
import Link from "next/link";
import { fetchData } from "@basic/lib/fetch-data";
import ProductList from "@basic/components/products/ProductList";
import { cn } from "@basic/utils";
import type { ApiResponse, Category, Product, SiteSettings, Translations } from "@basic/types";

/** One home page section: a category and some of its products. */
interface HomeCategorySection {
  category: Category;
  products: Product[];
}

const HomeCategoryProducts = async ({ text }: { text?: SectionText } = {}) => {
  const [transRes, settingsRes] = await Promise.allSettled([
    fetchData<ApiResponse<Translations>>({ api: "translations" }),
    fetchData<ApiResponse<SiteSettings>>({ api: `info/basic` }),
  ]);
  const translations: Translations =
    transRes.status === "fulfilled" ? transRes.value?.data || {} : {};
  const data = await fetchData<ApiResponse<HomeCategorySection[]>>({
    api: "homepage-category?no_child=1",
  });
  const categoryWiseProducts = data?.data || [];

  const settings: SiteSettings =
    settingsRes.status === "fulfilled" ? settingsRes.value?.data || {} : {};

  const store = await getStorefront();
  const headerColor = headingColor(settings, store.theme.settings);
  const defaultSort = await themeSetting("defaultSort", "new");

  return categoryWiseProducts?.length
    ? categoryWiseProducts.map(({ category, products }, index) => (
        <div key={index} className="container py-3">
          <div className="py-10 pb-6 flex items-center justify-center">
            <h3 className="font-poppins text-center text-4xl md:text-5xl font-normal">
              {category?.category_name}
            </h3>
          </div>

          <ProductList products={products} fixedItems={9} />
          <div className="flex justify-center">
            <Link
              href={`/categories/${category?.slug}?sort_type=${defaultSort}`}
              className={cn(
                "inline-block border rounded capitalize px-8 py-2 mt-2 font-semibold font-title transition-all duration-200 hover:opacity-80",
              )}
              style={{ borderColor: headerColor }}
            >
              {sectionText(text, "buttonText", translations["see-all"] || "See All")}
            </Link>
          </div>
        </div>
      ))
    : null;
};

export default HomeCategoryProducts;
