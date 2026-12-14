
import type { Banner } from "@glossyglow/types/banner.type";
import React from "react";

import UniverseCard from "./UniverseCard";
import UniverseSlider from "./UniverseSlider";
// import { useGetDynamicFetchingQuery } from "@glossyglow/store/api/productApi";
// import { useSelector } from "react-redux";
// import { fetchData } from "@glossyglow/lib/fetch-data";

const BrandProductCards = ({ sliders }: { sliders: Banner[] }) => {
  // const { data: settings = [] } = (await fetchData({ api: "info/basic" })) || {};
  // const { settings } = useSelector((state) => state.common);
  // const { data } = useGetDynamicFetchingQuery({
  //   api: `banners?show_on_hero=0`,
  // });
  // const banners = data?.data;
  // const sliders = banners?.slice(0, 3) || [];

  return (
    <>
      <div className="hidden  container lg:grid lg:grid-cols-3 gap-5">
        {sliders?.map((item) => {
          return (
            <UniverseCard key={item?.id} item={item}  />
          );
        })}
      </div>
      <UniverseSlider banners={sliders}  />
    </>
  );
};

export default BrandProductCards;
