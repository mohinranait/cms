import { sectionText, type SectionText } from "@/themes/shared/section-text";

import type { ApiResponse } from "@glossyglow/types/api.type";
import type { HomeCategory } from "@glossyglow/types/category.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import React from "react";
import TrandingTabs from "./TrandingTabs";
// import { useGetDynamicFetchingQuery } from "@glossyglow/store/api/productApi";

const YourProductTabs = async ({ text }: { text?: SectionText } = {}) => {
  const data = await fetchData<ApiResponse<HomeCategory[]>>({
    api: "homepage-category?tab_view=1&no_child=1",
  });
  // const {data} = useGetDynamicFetchingQuery({
  //    api: `homepage-category?tab_view=1&no_child=1`,
  //  })
  // const categoryWiseProducts = data?.data || [];

    const products = data?.data;

    if(!products || products.length === 0) {
      return null;
    }

  return (
    <section className="py-5">
      <div className="container">
        <div className="pb-3">
          <p className="text-2xl font-semibold text-center">{sectionText(text, "title", "Our Products")}</p>
        </div>
        <TrandingTabs categoryWiseProducts={products} />
      </div>
    </section>
  );
};

export default YourProductTabs;
