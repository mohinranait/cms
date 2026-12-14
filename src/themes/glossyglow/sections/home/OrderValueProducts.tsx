import type { ApiResponse } from "@glossyglow/types/api.type";
import type { OrderValueGiftPromotion } from "@glossyglow/types/promotion.type";
import type { Translations } from "@glossyglow/types/translation.type";
import { HiOutlineClock } from "react-icons/hi2";
import { fetchData } from "@glossyglow/lib/fetch-data";
import ProductList from "@glossyglow/components/products/ProductList";
import { siteConfig } from "@glossyglow/config/site";
import OrderValueGiftPanel from "./OrderValueGiftPanel";

export const formatOfferDate = (date?: string | null) => {
    if (!date)
        return null;
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime()))
        return null;
    return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

// First word in the accent color, the rest plain — same look as the other home section titles
export const splitTitle = (title = "") => {
    const [first, ...rest] = title.trim().split(/\s+/);
    return { first, rest: rest.join(" ") };
};

interface OrderValueProductsProps {
    headerColor?: string;
    primaryText?: string;
    translations: Translations;
}

const OrderValueProducts = async ({ headerColor, primaryText, translations }: OrderValueProductsProps) => {
    const res = await fetchData<ApiResponse<OrderValueGiftPromotion[]>>({
        api: "promotion/order-value-gifts",
    });
    // Only promotions limited to specific products have something to show here
    const promotions = (res?.data || []).filter((promotion) => promotion?.products?.length);

    if (!promotions.length)
        return null;

    return promotions.map((promotion) => {
        const minOrderValue = Number(promotion.min_order_value) || 0;
        const endDate = formatOfferDate(promotion.end_date);
        const { first, rest } = splitTitle(promotion.promotion_name || translations["free-gift"] || "Free Gift");

        return (<section key={promotion.discount_id} className="new-products py-3">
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
              {translations["and-get-free-gift"] || "and get a free gift"}
            </p>
            {endDate && (<p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-500">
                <HiOutlineClock className="h-3.5 w-3.5"/>
                {translations["offer-ends"] || "Offer ends"} {endDate}
              </p>)}
          </div>

          {/* What the customer gets for free */}
          <OrderValueGiftPanel promotion={promotion} headerColor={headerColor} primaryText={primaryText} translations={translations}/>

          {/* What the customer has to buy */}
          <div className="mb-4 flex items-center gap-3">
            <h3 className="shrink-0 text-xs sm:text-sm font-semibold uppercase tracking-wider text-gray-500">
              {translations["shop-to-unlock-gift"] || "Shop these products to unlock"}
            </h3>
            <span className="h-px flex-1 bg-gray-200"/>
          </div>
          <ProductList products={promotion.products || []} fixedItems={7}/>
        </div>
      </section>);
    });
};

export default OrderValueProducts;
