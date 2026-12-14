import apiSlice from "./apiSlice";
import type { FlashSaleResponse } from "@glossyglow/types/product.type";

const productFlashSaleAPI = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProductFlashSale: builder.query<FlashSaleResponse, { searchQuery?: string; locale?: string }>({
      query: (payload) => ({
        url: `product-flash-sale?${payload?.searchQuery}`,
        headers: {
          lang: payload?.locale,
        },
      }),
      providesTags: ["product-flash-sale"],
    }),
  }),
});

export const { useGetProductFlashSaleQuery } = productFlashSaleAPI;
