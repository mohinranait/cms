import type { CSSProperties } from "react";
import type { Product } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import ProductVerticalCard from "@glossyglow/components/cards/ProductVerticalCard";

interface RelatedProductsProps {
  relatedProducts: Product[];
  settings?: Settings;
  translations: Translations;
}

const RelatedProducts = ({ relatedProducts, settings, translations }: RelatedProductsProps) => {
  return (
    <div className="overflow-hidden border ">
      {/* Header */}
      <div className="flex p-4 items-center justify-between">
        <h3 className="font-title text-xl font-semibold">
          {translations["similar-products"] || "Similar Products"}
        </h3>
      </div>

      {/* Products */}
      <div
        className="mt-4 max-h-[550px] overflow-y-auto 
        [&::-webkit-scrollbar]:w-[6px]
        [&::-webkit-scrollbar-thumb]:rounded-full
        [&::-webkit-scrollbar-thumb]:bg-[var(--scrollbar-color)]
        [&::-webkit-scrollbar-track]:bg-transparent"
        style={
          {
            "--scrollbar-color": settings?.colors?.primary || "#000000",
          } as CSSProperties
        }
      >
        <div className="flex flex-col gap-3">
          {relatedProducts?.map((product, index) => (
            <ProductVerticalCard key={product?.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default RelatedProducts;
