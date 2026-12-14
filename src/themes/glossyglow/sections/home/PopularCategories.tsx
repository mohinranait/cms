import { sectionText, type SectionText } from "@/themes/shared/section-text";
import type { Category } from "@glossyglow/types/category.type";
import type { PaginatedResponse } from "@glossyglow/types/api.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import CategorySlider from "./CategorySlider";
import { excludeCategoryProperties } from "@glossyglow/utils/helpers";

const PopularCategories = async ({ text }: { text?: SectionText } = {}) => {

  const { data: popularCategories = [] } =
    (await fetchData<PaginatedResponse<Category>>({
      api: `categories?${excludeCategoryProperties().toString()}`,
    })) || {};
  return (
    <>
      <CategorySlider categoryList={popularCategories} text={text} />
    </>
  );
};

export default PopularCategories;
