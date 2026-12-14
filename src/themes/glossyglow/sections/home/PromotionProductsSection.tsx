import type { Product } from "@glossyglow/types/product.type";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { PromotionProductGroup } from "@glossyglow/types/promotion.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import { Link } from "@/themes/shared/navigation";
import ProductList from "@glossyglow/components/products/ProductList";

interface PromotionProductsSectionProps {
  /** endpoint returning promotion groups, each with its products */
  api: string;
  title: string;
  headerColor?: string;
  seeAllLabel: string;
}

/**
 * Products of every group of a promotion endpoint (flat discount, price break,
 * buy x get y), each product once.
 */
const PromotionProductsSection = async ({
  api,
  title,
  headerColor,
  seeAllLabel,
}: PromotionProductsSectionProps) => {
  const res = await fetchData<ApiResponse<PromotionProductGroup[]>>({ api });
  const groups = res?.data || [];

  const uniqueProductsMap = new Map<number, Product>();
  groups
    .flatMap((group) => group?.products || [])
    .forEach((product) => {
      if (product?.id && !uniqueProductsMap.has(product.id)) {
        uniqueProductsMap.set(product.id, product);
      }
    });
  const products = Array.from(uniqueProductsMap.values());

  if (!products.length) return null;

  return (
    <section className="new-products py-3">
      <div className="container">
        <div className="py-10 pb-6 text-center">
          <h2 className=" font-poppins text-center text-4xl md:text-5xl font-normal">
            <span className="inline-block font-poppins" style={{ color: headerColor }}>
              {title}
            </span>
            <span className="inline-block ml-2 px-2 font-poppins">Offers</span>
          </h2>
        </div>

        <ProductList products={products} fixedItems={7} />

        <div className="flex justify-center">
          <Link
            href="/products?sort_type=new"
            className="inline-block border rounded px-4 py-2 mt-2 font-semibold font-title transition-all duration-200 hover:opacity-80"
            style={{ borderColor: headerColor }}
          >
            {seeAllLabel}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PromotionProductsSection;
