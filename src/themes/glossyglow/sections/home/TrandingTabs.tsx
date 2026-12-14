"use client";
import type { HomeCategory } from "@glossyglow/types/category.type";
import ProductList from "@glossyglow/components/products/ProductList";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "@glossyglow/store/hooks";

const TrandingTabs = ({ categoryWiseProducts }: { categoryWiseProducts: HomeCategory[] }) => {
  const { settings } = useAppSelector((state) => state.common);
  const [activeCategory, setActiveCategory] = useState(categoryWiseProducts[0]);
  const catLength = categoryWiseProducts?.length || 0;
  const sliceLength = catLength > 6 ? 6 : catLength;

  useEffect(() => {
    if(categoryWiseProducts?.length > 0){
      setActiveCategory(categoryWiseProducts[0])
    }
  },[categoryWiseProducts])

  
  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-3 pb-6">
        {categoryWiseProducts?.slice(0, sliceLength).map((item, i) => {
          return (
            <button
              key={i}
              className={`px-3 border border-gray-100 rounded-full py-1  ${activeCategory?.category?.id === item.category.id && ""} `}
              type="button"
              onClick={() => setActiveCategory(item)}
              style={{
                backgroundColor:
                  activeCategory?.category?.id === item.category.id
                    ? settings?.colors?.primary
                    : "",
                color:
                  activeCategory?.category?.id === item.category.id
                    ? settings?.colors?.primary_text
                    : "",
              }}
            >
              {item.category.category_name}
            </button>
          );
        })}
      </div>
      <ProductList
        products={activeCategory?.products || []}
        fixedItems={3}
        cardBorder={true}
      />
    </div>
  );
};

export default TrandingTabs;
