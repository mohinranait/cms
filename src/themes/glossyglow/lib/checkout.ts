import type {
  CartItem,
  DiscountCoupon,
  OrderValueDiscount,
} from "@glossyglow/types/cart.type";
import type { OrderItemPayload } from "@glossyglow/types/order.type";
import type { PaymentMethod, PaymentOption } from "@glossyglow/types/payment.type";
import type { PromotionFlags } from "@glossyglow/config/promotions";

// Calculating coupon discount
/**
 * The getCouponDiscount function calculates the discount amount based on the discount coupon type and
 * total price.
 * @param discountCoupon - An object representing the discount coupon. It should have the following
 * properties:
 * @param totalPrice - The total price of the items in the cart.
 * @returns The function `getCouponDiscount` returns the discount amount based on the discount coupon
 * and total price.
 */
export const getCouponDiscount = (
  discountCoupon: DiscountCoupon | null,
  totalPrice: number,
) => {
  if (
    !discountCoupon ||
    discountCoupon?.coupon_type !== "cart" ||
    discountCoupon?.minimum_order > totalPrice // minimum_order_amount
  ) {
    return 0;
  }
  let discountAmount = 0;
  if (discountCoupon?.discount_type === "percentage") {
    discountAmount = totalPrice * (discountCoupon?.discount_amount / 100);
    if (discountAmount > discountCoupon?.max_discount) {
      return discountCoupon?.max_discount || 0;
    }
    return discountAmount;
  } else if (discountCoupon?.discount_type === "flat") {
    // a flat coupon never takes more than the cart is worth
    return Math.min(
      Number(discountCoupon?.discount_amount) || 0,
      Math.max(0, totalPrice),
    );
  }
  return discountAmount;
};

/**
 * Cart subtotal that counts toward an order value promotion (discount or gift).
 * If `products` is a non-empty list, only those products count;
 * otherwise the whole cart counts.
 */
export const getPromotionEligibleTotal = (
  cart: CartItem[],
  products?: Array<{ id: number }> | null,
) => {
  if (!Array.isArray(products) || products.length === 0) {
    return getCartTotal(cart);
  }

  const productIds = new Set(products.map((p) => String(p.id)));

  return getCartTotal(
    (cart || []).filter((item) => productIds.has(String(item?.id))),
  );
};

export const getOrderValueDiscountEligibleTotal = (
  discount: OrderValueDiscount,
  cart: CartItem[],
) =>
  getPromotionEligibleTotal(cart, discount?.products);

/**
 * Discount of the highest order value tier the cart reaches.
 * Percentage tiers apply to the eligible total; flat tiers never take more
 * than the eligible products' total.
 */
export const getOrderValueDiscount = (
  orderValueDiscounts: OrderValueDiscount[] | undefined,
  cart: CartItem[],
) => {
  if (!Array.isArray(orderValueDiscounts) || orderValueDiscounts.length === 0) {
    return 0;
  }

  const sortedDiscounts = [...orderValueDiscounts].sort(
    (a, b) =>
      parseFloat(String(b.min_order_value)) -
      parseFloat(String(a.min_order_value)),
  );

  let eligibleTotal = 0;
  const matchedDiscount = sortedDiscounts.find((discount) => {
    eligibleTotal = getOrderValueDiscountEligibleTotal(discount, cart);
    return (
      eligibleTotal > 0 &&
      eligibleTotal >= parseFloat(String(discount.min_order_value))
    );
  });

  if (!matchedDiscount) {
    return 0;
  }

  const discountValue = parseFloat(String(matchedDiscount.discount_value)) || 0;

  if (matchedDiscount.discount_type === "percentage") {
    return (eligibleTotal * discountValue) / 100;
  }

  // flat / fixed amount discount (never more than the eligible products' total)
  return Math.min(discountValue, eligibleTotal);
};

/**
 * Unit price a cart line is charged at. Lines added before promotions existed
 * have no `finalPrice`, so they fall back to the variant price.
 */
export const getCartItemPrice = (item: CartItem | null | undefined) => {
  if (item?.is_free_gift) return 0;
  if (item?.finalPrice !== undefined && item?.finalPrice !== null) {
    return Number(item.finalPrice) || 0;
  }
  return Number(item?.selectedBarCode?.discount_selling_price) || 0;
};

//Formatting cart items for order
/**
 * Formats cart items into order_items payload. Free gift lines (buy_x_get_y and
 * order value gifts) go with price 0 and their promotion; combo lines carry the
 * variant chosen for each combo item.
 */
export const getOrderFormattedCartItems = (allCartItems: CartItem[]) => {
  const order_items: OrderItemPayload[] = [];

  (allCartItems || []).forEach((item) => {
    // Free gift and combo lines use a string cart key, so the real variant id comes from the barcode
    const barcodeId =
      typeof item.selectedBarCode?.id === "number"
        ? item.selectedBarCode.id
        : typeof item.barcodeId === "number"
          ? item.barcodeId
          : item.barcodes?.[0]?.id || null;

    const lineItem: OrderItemPayload = {
      product_id: item.id,
      barcode_id: barcodeId,
      quantity: item.quantity,
      price: getCartItemPrice(item),
    };

    if (item.comboSelections?.length) {
      lineItem.combo_selections = item.comboSelections.map((sel) => ({
        included_product_id: sel.included_product_id,
        barcode_id: sel.barcode_id,
      }));
    }

    if (item.promotion_type && item.promotion_id) {
      lineItem.promotion_type = item.promotion_type;
      lineItem.promotion_id = item.promotion_id;
    }

    order_items.push(lineItem);
  });

  return order_items;
};

// (item.minimum_wholesale_quantity > 0 &&
// item.quantity >= item.minimum_wholesale_quantity

/**
 * The function calculates the total price of items in a shopping cart based on their quantity and
 * discount selling price.
 * @param allCartItems - An array of objects representing the items in the cart. Each object should
 * have the following properties:
 * @returns the total value of the cart items.
 */
export const getCartTotal = (allCartItems: CartItem[]) => {
  let total = 0;
  if (Array.isArray(allCartItems)) {
    allCartItems.forEach((item) => {
      total += (item?.quantity || 1) * getCartItemPrice(item);
    });
  }
  return total;
};

/**
 * The function `getDefaultFormValues` returns an object with default values for the form of
 * shipping information. The default values are retrieved from the local storage. If the values
 * are not found in the local storage, the fields are set as empty strings.
 * @returns An object with the following properties:
 * name: The default name of the user.
 * address: The default address of the user.
 * phone: The default phone number of the user.
 * city: The default city of the user.
 */
export const getDefaultFormValues = () => ({
  name: localStorage.getItem("name") || "",
  address: localStorage.getItem("address") || "",
  phone: localStorage.getItem("phone") || "",
  city: localStorage.getItem("city") || "",
});

/**
 * This function takes an array of active payment methods and returns the auto selected payment option
 *
 * If there are no active payment methods, it returns null.
 *
 * If there is only one active payment method, it returns the key of the payment method.
 *
 * If the key of the only active payment method is 'COD', it returns 'no_payment', otherwise it
 * returns 'total_payment'.
 */
export const getAutoSelectedPaymentOption = (
  activePaymentMethods: PaymentMethod[] | null | undefined,
): PaymentOption | null | undefined => {
  if (!activePaymentMethods || activePaymentMethods.length === 0) return null;
  const isCodExists = activePaymentMethods?.find(
    (payMethod) => payMethod?.key === "COD",
  );

  if (activePaymentMethods.length === 1) {
    if (activePaymentMethods[0].key === "COD") return "no_payment";
    else return "total_payment";
  } else if (activePaymentMethods.length > 1 && !isCodExists) {
    return "total_payment";
  }
};

// When is_free_delivery is active for every product (free gifts don't decide it)
export const getFreeDelivery = (allCartItems: CartItem[] = []) => {
  const paidItems = (allCartItems || []).filter((item) => !item?.is_free_gift);
  if (paidItems.length === 0) return false;
  return paidItems.every((item) => item?.is_free_delivery === 1);
};

// Free delivery when the cart has at least `quantityLimit` items (free gifts not counted)
export const getFreeDeliveryForQuantityLimit = (
  allCartItems: CartItem[] = [],
  quantityLimit: number | string = 0,
) => {
  const limit = Number(quantityLimit);
  if (!limit || limit <= 0) return false;

  const quantity = (allCartItems || [])
    .filter((item) => !item?.is_free_gift)
    .reduce((acc, item) => acc + (item.quantity || 0), 0);
  return quantity >= limit;
};

/**
 * Every amount of the checkout, in one place so the page and the order
 * payload always agree. Promotions that are off add nothing.
 *
 * @param {object} input
 * @param {Array} input.cart
 * @param {object|null} input.discountCoupon
 * @param {Array} input.orderValueDiscounts
 * @param {number} [input.freeDeliveryAmountLimit]
 * @param {number|string} [input.freeDeliveryQtyLimit]
 * @param {number} [input.deliveryAreaCharge] charge of the chosen delivery area
 * @param {object} input.flags result of getPromotionFlags
 * @param {number} [input.affiliateBalance]
 * @param {number} [input.payWithAffiliate]
 */
export interface CheckoutSummaryInput {
  cart: CartItem[];
  discountCoupon: DiscountCoupon | null;
  orderValueDiscounts: OrderValueDiscount[] | undefined;
  freeDeliveryAmountLimit?: number | string | null;
  freeDeliveryQtyLimit?: number | string | null;
  deliveryAreaCharge?: number | string | null;
  flags: PromotionFlags | null | undefined;
  affiliateBalance?: number | string;
  payWithAffiliate?: number | string;
}

export const getCheckoutSummary = ({
  cart,
  discountCoupon,
  orderValueDiscounts,
  freeDeliveryAmountLimit,
  freeDeliveryQtyLimit,
  deliveryAreaCharge,
  flags,
  affiliateBalance = 0,
  payWithAffiliate = 0,
}: CheckoutSummaryInput) => {
  const total = getCartTotal(cart);
  const couponDiscount = getCouponDiscount(discountCoupon, total);
  // coupon and order value discount together never take the total below 0
  const orderValueDiscount = flags?.orderValueDiscount
    ? Math.min(
        getOrderValueDiscount(orderValueDiscounts, cart),
        Math.max(0, total - couponDiscount),
      )
    : 0;
  const totalWithDiscount = Math.max(
    0,
    total - couponDiscount - orderValueDiscount,
  );

  const freeDelivery = getFreeDelivery(cart);
  const isFreeByAmount =
    (Number(freeDeliveryAmountLimit) || 0) > 0 &&
    totalWithDiscount >= Number(freeDeliveryAmountLimit);
  const isFreeByQuantity =
    Boolean(flags?.quantityFreeDelivery) &&
    getFreeDeliveryForQuantityLimit(cart, freeDeliveryQtyLimit ?? 0);
  const deliveryCharge =
    freeDelivery || isFreeByAmount || isFreeByQuantity
      ? 0
      : Number(deliveryAreaCharge) || 0;

  const grandTotal = totalWithDiscount + deliveryCharge;

  // the affiliate balance pays at most the whole order
  const usableAffiliateBalance = flags?.affiliate
    ? Number(affiliateBalance) || 0
    : 0;
  const maxAffiliateUsable = Math.max(
    0,
    Math.min(usableAffiliateBalance, grandTotal),
  );
  const affiliatePaid = Math.min(
    Math.max(0, Number(payWithAffiliate) || 0),
    maxAffiliateUsable,
  );
  const payable = grandTotal - affiliatePaid;

  return {
    total,
    couponDiscount,
    orderValueDiscount,
    totalWithDiscount,
    deliveryCharge,
    grandTotal,
    maxAffiliateUsable,
    affiliatePaid,
    payable,
  };
};
