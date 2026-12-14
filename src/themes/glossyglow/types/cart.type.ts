import type { Barcode, Product } from "./product.type";

/** Variant chosen for one item of a combo product */
export interface ComboSelection {
  included_product_id: number;
  barcode_id: number | null;
}

export type PromotionType = "buy_x_get_y" | "order_value_gift";

/** Fields a product carries when it is an order value gift */
export interface OrderValueGiftMeta {
  min_order_value?: number | string;
  promotion_id?: number;
  get_qty?: number | string;
  /** products whose total unlocks the gift; empty means the whole cart */
  eligible_products?: Array<{ id: number }>;
}

/** A product as it can be passed to the cart */
export type CartProduct = Product & OrderValueGiftMeta;

export interface CartItem extends CartProduct {
  /**
   * Key of the cart line. The variant id for regular items; a string key for
   * free gifts and combos, so they never merge with a paid line of the same variant.
   */
  barcodeId: number | string;
  selectedBarCode: Barcode;
  availableSizes: Barcode[];
  quantity: number;
  basePrice: number;
  finalPrice: number;
  /** selected variant of each buy_x_get_y free product, by free product id */
  selectedFreeProducts?: Record<number, Barcode>;
  comboSelections?: ComboSelection[];
  promotion_type?: PromotionType;
  promotion_id?: number;
  promotion_name?: string;
  /** free gift lines are always ৳0 and their quantity is fixed by the promotion */
  is_free_gift?: boolean;
}

export type DiscountType = "percentage" | "flat";

export interface DiscountCoupon {
  code: string;
  coupon_type: string;
  discount_type: DiscountType;
  discount_amount: number;
  max_discount: number;
  minimum_order: number;
}

export interface OrderValueDiscount {
  id?: number;
  min_order_value: number | string;
  discount_value: number | string;
  discount_type: string;
  /** when not empty, only these products count toward min_order_value */
  products?: Product[];
  discount?: {
    name?: string | null;
    end_date?: string | null;
  } | null;
}
