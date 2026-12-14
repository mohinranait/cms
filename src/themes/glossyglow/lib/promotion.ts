import type { CartItem } from "@glossyglow/types/cart.type";
import type { BuyXGetYCampaign, BuyXGetYPickMap } from "@glossyglow/types/promotion.type";

/** A buy_x_get_y free gift line of the cart */
export const isBuyXGetYGift = (item: CartItem | null | undefined) =>
  item?.promotion_type === "buy_x_get_y" && Boolean(item?.is_free_gift);

/** Total free items a campaign gives, over all of its groups */
export const getCampaignTargetFreeQty = (campaign: BuyXGetYCampaign) =>
  (campaign?.get?.groups || []).reduce(
    (sum, group) => sum + (Number(group.get_qty) || 0),
    0,
  );

/** How many paid items of the cart count toward a campaign's buy quantity */
export const getCampaignBuyQtyInCart = (
  cart: CartItem[],
  campaign: BuyXGetYCampaign,
) => {
  const buyProducts = campaign?.buy?.products || [];
  const productIds = new Set(buyProducts.map((p) => String(p.id)));
  const productSlugs = new Set(buyProducts.map((p) => p.slug));
  const barcodeIds = new Set(
    buyProducts.flatMap((p) => (p.barcodes || []).map((b) => String(b.id))),
  );

  return (cart || [])
    .filter((item) => {
      // free gifts never count as bought products
      if (item.is_free_gift) return false;
      return (
        productIds.has(String(item.id)) ||
        productSlugs.has(item.slug) ||
        barcodeIds.has(String(item.barcodeId)) ||
        barcodeIds.has(String(item.selectedBarCode?.id))
      );
    })
    .reduce((sum, item) => sum + (item.quantity || 1), 0);
};

/** How many free gifts of a campaign are already in the cart */
export const getCampaignFreeQtyInCart = (
  cart: CartItem[],
  campaignId: number,
) =>
  (cart || [])
    .filter(
      (item) =>
        isBuyXGetYGift(item) && String(item.promotion_id) === String(campaignId),
    )
    .reduce((sum, item) => sum + (item.quantity || 1), 0);

export const isCampaignQualified = (
  cart: CartItem[],
  campaign: BuyXGetYCampaign,
) =>
  getCampaignBuyQtyInCart(cart, campaign) >=
  (Number(campaign?.buy?.buy_qty) || 1);

export interface QualifiedCampaign {
  campaign: BuyXGetYCampaign;
  totalBuyQty: number;
  requiredBuyQty: number;
  totalTargetFree: number;
  currentFreeInCart: number;
  isFullyClaimed: boolean;
}

/**
 * First campaign the cart qualifies for. With `unclaimedOnly`, campaigns whose
 * free gifts are all in the cart already are skipped.
 */
export const findQualifiedCampaign = (
  cart: CartItem[],
  campaigns: BuyXGetYCampaign[] = [],
  { unclaimedOnly = false } = {},
): QualifiedCampaign | null => {
  if (!campaigns?.length || !cart?.length) return null;

  for (const campaign of campaigns) {
    const requiredBuyQty = Number(campaign?.buy?.buy_qty) || 1;
    const totalBuyQty = getCampaignBuyQtyInCart(cart, campaign);
    if (totalBuyQty < requiredBuyQty) continue;

    const totalTargetFree = getCampaignTargetFreeQty(campaign);
    const currentFreeInCart = getCampaignFreeQtyInCart(cart, campaign.id);
    const isFullyClaimed =
      totalTargetFree > 0 && currentFreeInCart >= totalTargetFree;

    if (unclaimedOnly && currentFreeInCart >= totalTargetFree) continue;

    return {
      campaign,
      totalBuyQty,
      requiredBuyQty,
      totalTargetFree,
      currentFreeInCart,
      isFullyClaimed,
    };
  }
  return null;
};

/** Sum of picked quantities */
export const getPickedQty = (picks: BuyXGetYPickMap = {}) =>
  Object.values(picks).reduce((sum, item) => sum + (item.quantity || 0), 0);

/** Price of a variant: discounted price first, then the selling price */
export const getBarcodePrice = (barcode?: {
  discount_selling_price?: number | string | null;
  selling_price?: number | string | null;
}) =>
  parseFloat(
    String(barcode?.discount_selling_price || barcode?.selling_price || 0),
  ) || 0;
