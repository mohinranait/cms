import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Banner } from "@glossyglow/types/banner.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import React from "react";
import UniverseCard from "./UniverseCard";
import UniverseSlider from "./UniverseSlider";
// import { useSelector } from "react-redux";
// import { useGetDynamicFetchingQuery } from "@glossyglow/store/api/productApi";

const UniverseSection = async () => {
  const { data: banners = [] } =
    (await fetchData<ApiResponse<Banner[]>>({
      api: "banners?show_on_hero=0",
    })) || {};
  const sliders = banners?.slice(3, 5) || [];

  //  const { settings } = useSelector((state) => state.common);
  //   const { data } = useGetDynamicFetchingQuery({
  //     api: `banners?show_on_hero=0`,
  //   });
  //   const banners = data?.data;
  //   const sliders = banners?.slice(3, 5) || [];

  if(!sliders.length) return null;

  return (
    <section className="py-5">
      {/* For Desktop */}
      <div className="hidden container lg:grid grid-cols-1 lg:grid-cols-3 gap-y-5 lg:gap-y-0 gap-x-5">
        {sliders?.map((item, index) => {
          const isLarge = index % 2 === 1;

          return (
            <UniverseCard
              key={item?.id}
              item={item}
              className={
                isLarge
                  ? "col-span-1 lg:col-span-2 !aspect-[2/1] lg:!aspect-[2/1]"
                  : "col-span-1"
              }
            />
          );
        })}
      </div>

      {/* For Mobile */}
      <UniverseSlider banners={sliders} />
    </section>
  );
};

export default UniverseSection;
