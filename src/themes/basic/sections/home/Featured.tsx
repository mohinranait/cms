import { fetchData } from "@basic/lib/fetch-data";
import ProductList from "@basic/components/products/ProductList";
import type { FeaturedProductResponse } from "@basic/types";

const Featured = async () => {
 
  const data = await fetchData<FeaturedProductResponse>({ api: `featured-product?per_page=5` });
  const products = data?.data || [];

  return <ProductList products={products} fixedItems={3} />;
};

export default Featured;
