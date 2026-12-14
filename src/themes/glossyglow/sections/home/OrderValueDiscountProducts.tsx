import type { Translations } from "@glossyglow/types/translation.type";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { OrderValueDiscount } from "@glossyglow/types/cart.type";
import { HiOutlineClock } from "react-icons/hi2";
import { fetchData } from "@glossyglow/lib/fetch-data";
import ProductList from "@glossyglow/components/products/ProductList";
import { siteConfig } from "@glossyglow/config/site";
import { formatOfferDate, splitTitle } from "./OrderValueProducts";

interface OrderValueDiscountProductsProps {
  headerColor?: string;
  translations: Translations;
}

const formatAmount = (value: number | string) => {
  const number = Number(value) || 0;
  return Number.isInteger(number) ? number : number.toFixed(2);
};

const OrderValueDiscountProducts = async ({
  headerColor,
  translations,
}: OrderValueDiscountProductsProps) => {
  const res = await fetchData<ApiResponse<OrderValueDiscount[]>>({
    api: "promotion/order-value-discounts",
  });
  // Only discounts limited to specific products have something to show here
  const discounts = (res?.data || []).filter((discount) => discount?.products?.length);

  if (!discounts.length) return null;

  return discounts.map((discount) => {
    const minOrderValue = formatAmount(discount.min_order_value);
    const discountValue = formatAmount(discount.discount_value);
    const discountLabel =
      discount.discount_type === "percentage"
        ? `${discountValue}%`
        : `${siteConfig.currency.shortForm}${discountValue}`;
    const endDate = formatOfferDate(discount.discount?.end_date);
    const { first, rest } = splitTitle(
      discount.discount?.name || translations["order-value-discount"] || "Order Value Discount",
    );

    return (
      <section key={discount.id} className="new-products py-3">
        <div className="container">
          {/* Section title */}
          <div className="mx-auto max-w-3xl pt-10 pb-6 md:pb-8 text-center">
            <h2 className="font-poppins text-3xl sm:text-4xl md:text-5xl font-normal leading-tight">
              <span className="font-poppins" style={{ color: headerColor }}>
                {first}
              </span>
              {rest && <span className="font-poppins"> {rest}</span>}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-gray-600">
              {translations["buy-from-these-products"] || "Shop from these products for"}{" "}
              <span className="font-semibold" style={{ color: headerColor }}>
                {siteConfig.currency.shortForm}
                {minOrderValue}+
              </span>{" "}
              {translations["and-get"] || "and get"}{" "}
              <span className="font-semibold" style={{ color: headerColor }}>
                {discountLabel} {translations["off"] || "OFF"}
              </span>
            </p>
            {endDate && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-500">
                <HiOutlineClock className="h-3.5 w-3.5" />
                {translations["offer-ends"] || "Offer ends"} {endDate}
              </p>
            )}
          </div>

          <ProductList products={discount.products || []} fixedItems={7} />
        </div>
      </section>
    );
  });
};

export default OrderValueDiscountProducts;
