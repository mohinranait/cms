import { sectionText, type SectionText } from "@/themes/shared/section-text";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Product } from "@glossyglow/types/product.type";
import type { PartialSettings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React from "react";
import { fetchData } from "@glossyglow/lib/fetch-data";
import NewlyLunchProducts from "./NewlyLunchProducts";

interface NewlyLunchProductsSectionProps {
  settings?: PartialSettings;
  translations: Translations;
}

const NewlyLunchProductsSection = async ({
  settings,
  translations,
  text,
}: NewlyLunchProductsSectionProps & { text?: SectionText }) => {
  const data = await fetchData<ApiResponse<Product[]>>({
    api: "product-latest?per_page=20",
  });
  const bestProducts = data?.data || [];

  if(!bestProducts || bestProducts.length === 0) {
    return null;
  }
  return (
    <section className="py-5">
      <NewlyLunchProducts products={bestProducts} settings={settings} translations={translations} text={text} />
    </section>
  );
};

export default NewlyLunchProductsSection;
