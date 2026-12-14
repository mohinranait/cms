import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Banner } from "@glossyglow/types/banner.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import React from "react";
import FeatureCategoryMotion from "./FeatureCategoryMotion";
import FeatureCategoryCard from "./FeatureCategoryCard";
import FeatureCategorySlider from "./FeatureCategorySlider";

const FeatureCategory = async () => {
  const [productRes] = await Promise.allSettled([
    fetchData<ApiResponse<Banner[]>>({ api: `banners?show_on_hero=1` }),
  ]);

  const cBanners =
    productRes.status === "fulfilled" ? productRes.value?.data || [] : [];

  if (!cBanners?.length) return null;

  return (
    <>
      <div className=" hidden col-span-1 h-full pt-5 lg:pt-0 md:grid md:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-5">
        {cBanners?.slice(0, 2)?.map((item, index) => (
          <FeatureCategoryMotion key={item?.id} index={index}>
            <FeatureCategoryCard item={item} />
          </FeatureCategoryMotion>
        ))}
      </div>

      <FeatureCategorySlider cBanners={cBanners} />
    </>
  );
};

export default FeatureCategory;
