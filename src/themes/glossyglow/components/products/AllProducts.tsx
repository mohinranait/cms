
import ProductCard from "../cards/ProductCard";
import { siteConfig } from "@glossyglow/config/site";
import type { Product } from "@glossyglow/types/product.type";

const AllProducts = ({ relatedProducts }: { relatedProducts?: Product[] | null }) => {
  const products = relatedProducts || [];


  return (
    <>
      <div className="products-wpr grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 lg:gap-5 mb-12">
        {products?.map((product, i) => (
          <div className="col-span-1" key={i}>
            <ProductCard
              product={product}
              className="border border-gray-200 shadow-none"
            />
          </div>
        ))}
      </div>
     
    </>
  );
};

export default AllProducts;
