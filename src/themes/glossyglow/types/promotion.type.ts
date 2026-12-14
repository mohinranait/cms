import type { Barcode, Product, SizeChart } from "./product.type";

/** A product inside a promotion response (buy x get y campaign, order value gift) */
export interface PromotionProduct extends Product {
  size_chart?: SizeChart | null;
}

export interface BuyXGetYGroup {
  get_qty: number | string;
  products: PromotionProduct[];
}

/** Response item of `promotion/buy-x-get-y-s` */
export interface BuyXGetYCampaign {
  id: number;
  name: string;
  end_date?: string | null;
  buy: {
    buy_qty: number | string;
    products: PromotionProduct[];
  };
  get: {
    groups: BuyXGetYGroup[];
  };
}

/** A product picked in a buy x get y selection: a variant and how many of it */
export interface BuyXGetYPick {
  product: PromotionProduct;
  selectedBarCode: Barcode;
  quantity: number;
}

/** Picks keyed by variant id */
export type BuyXGetYPickMap = Record<string, BuyXGetYPick>;

export interface OrderValueGiftProduct extends PromotionProduct {
  get_qty?: number | string;
}

/** Response item of `promotion/order-value-gifts` */
export interface OrderValueGiftPromotion {
  discount_id: number;
  promotion_name?: string | null;
  min_order_value: number | string;
  end_date?: string | null;
  /** when not empty, only these products count toward min_order_value */
  products?: Product[];
  gifts?: OrderValueGiftProduct[];
}

/** Response item of `product-flat-discount`, `product-price-break` and `product-buy-x-get-y` */
export interface PromotionProductGroup {
  products?: Product[];
}
