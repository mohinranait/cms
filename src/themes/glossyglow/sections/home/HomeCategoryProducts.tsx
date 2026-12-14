// "use client";
// import { useGetDynamicFetchingQuery } from "@glossyglow/store/api/productApi";
// import { fetchData } from "@glossyglow/lib/fetch-data";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { HomeCategory } from "@glossyglow/types/category.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import BeautyCareProducts from "./BeautyCareProducts";

const HomeCategoryProducts = async () => {
  const data = await fetchData<ApiResponse<HomeCategory[]>>({
    api: "homepage-category?tab_view=0&no_child=1",
  });

  // const { data } = useGetDynamicFetchingQuery({
  //   api: `homepage-category?tab_view=0&no_child=1`,
  // });
  const categoryWiseProducts = data?.data || [];

  if(!categoryWiseProducts || categoryWiseProducts.length === 0) {
    return null;
  }

  return categoryWiseProducts?.length
    ? categoryWiseProducts?.map((category) => (
        <BeautyCareProducts key={category?.id} category={category} />
      ))
    : null;
};

export default HomeCategoryProducts;
