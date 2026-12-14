import apiSlice from "./apiSlice";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type {
  BuyXGetYCampaign,
  OrderValueGiftPromotion,
} from "@glossyglow/types/promotion.type";

const promotionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOrderValueGift: builder.query<ApiResponse<OrderValueGiftPromotion[]>, void>({
      query: () => `promotion/order-value-gifts`,
    }),
    getBuyXGetYPromotions: builder.query<ApiResponse<BuyXGetYCampaign[]>, void>({
      query: () => `promotion/buy-x-get-y-s`,
    }),
  }),
});

export const {
  useGetOrderValueGiftQuery,
  useGetBuyXGetYPromotionsQuery,
} = promotionApi;
