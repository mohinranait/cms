import apiSlice from "./apiSlice";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { OrderValueDiscount } from "@glossyglow/types/cart.type";

const orderValueDiscountsAPI = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOrderValueDiscounts: builder.query<ApiResponse<OrderValueDiscount[]>, void>({
      query: () => ({
        url: "promotion/order-value-discounts",
      }),
      providesTags: ["order-value-discounts"],
    }),
  }),
});

export const { useGetOrderValueDiscountsQuery } = orderValueDiscountsAPI;
