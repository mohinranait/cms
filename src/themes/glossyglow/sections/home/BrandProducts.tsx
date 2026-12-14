import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Banner } from "@glossyglow/types/banner.type";
import React from "react";
// import BrandProductCards from "./BrandProductCards";
import { fetchData } from "@glossyglow/lib/fetch-data";
import BrandProductCards from "./BrandProductCards";
// import { fetchData } from "@glossyglow/lib/fetch-data";
// import { useGetDynamicFetchingQuery } from "@glossyglow/store/api/productApi";

const BrandProducts = async () => {
  const { data: getSliders = [] } =
    (await fetchData<ApiResponse<Banner[]>>({
      api: "banners?show_on_hero=0",
      revalidate: 3600,
    })) || {};
  //  const banners = data || [];
  const sliders = getSliders?.slice(0, 3) || [];

  if(!sliders || sliders.length === 0) {
    return null;
  }

  return <section className="py-5">
    <BrandProductCards sliders={sliders}  />
  </section>;
};

export default BrandProducts;
