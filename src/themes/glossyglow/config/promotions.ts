import type { Settings } from "@glossyglow/types/settings.type";

/**
 * Promotion features a business can turn on or off:
 * buyXGetY, comboProduct, priceBreak, flatDiscount, orderValueGift,
 * orderValueDiscount, quantityFreeDelivery, affiliate.
 *
 * This file is the only place that decides whether a feature is on. Every page,
 * component and the cart read the result of `getPromotionFlags`, so switching
 * the source (env today, the `info/basic` settings API later) only needs a
 * change here.
 */

export type PromotionFeature =
  | "buyXGetY"
  | "comboProduct"
  | "priceBreak"
  | "flatDiscount"
  | "orderValueGift"
  | "orderValueDiscount"
  | "quantityFreeDelivery"
  | "affiliate";

/** flatDiscount is a plain 0 (always off) for now, the rest are booleans */
export type PromotionFlags = Record<Exclude<PromotionFeature, "flatDiscount">, boolean> & {
  flatDiscount: boolean | number;
};


/** 1 means on; anything else (0, empty, missing) means off */
const isOn = (value: unknown) => String(value ?? "").trim() === "1";

/**
 * Which promotion features are on for this business.
 *
 * `settings` is not used yet. When the settings API sends the flags, read them
 * here, e.g. `buyXGetY: isOn(settings?.promotion_buy_x_get_y)`.
 */
// eslint-disable-next-line no-unused-vars
export const getPromotionFlags = (settings?: Settings | null): PromotionFlags => {
  const addons: Partial<Settings["addons"]> = settings?.addons ?? {};
  return {
  buyXGetY: isOn(addons.buy_x_get_y),
  comboProduct: isOn(addons.combo_discount),
  priceBreak: isOn(addons.price_break_discount),
  flatDiscount: 0,
  orderValueGift: isOn(addons.order_value_gift),
  orderValueDiscount: isOn(addons.order_value_discount),
  quantityFreeDelivery: isOn(1),
  affiliate: isOn(addons.enable_affiliate_marketing),
}
};
