import { sectionText, type SectionText } from "@/themes/shared/section-text";

import type { FlashSaleResponse } from "@glossyglow/types/product.type";
import type { PartialSettings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import React from "react";
import OfferSectionSlider from "./OfferSectionSlider";
import { fetchData } from "@glossyglow/lib/fetch-data";

interface OfferSectionProps {
  settings?: PartialSettings;
  translations: Translations;
}

const OfferSection = async ({ settings, translations, text }: OfferSectionProps & { text?: SectionText }) => {
  const data = await fetchData<FlashSaleResponse>({
    api: `product-flash-sale?per_page=20`,
    revalidate: 3600,
  });

  const products = data?.data || [];

  if(!data?.flashSale || !products.length){
    return null;
  }

  return (
    <section className="py-5">
      <OfferSectionSlider data={data} settings={settings} translations={translations} text={text} />
    </section>
  );
};

export default OfferSection;
