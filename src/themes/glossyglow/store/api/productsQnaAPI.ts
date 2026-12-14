import apiSlice from "./apiSlice";
import type { PaginatedResponse } from "@glossyglow/types/api.type";
import type { Faq } from "@glossyglow/types/faq.type";

const productsQnaAPI = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    addToProductQna: builder.mutation<unknown, Record<string, unknown>>({
      query: (payload) => ({
        url: "product-questions",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["product-qna"],
    }),
    getProductQnaList: builder.query<PaginatedResponse<Faq>, number>({
      query: (productId) => `products-questions/${productId}`,
      providesTags: ["product-qna"],
    }),
  }),
});

export const { useAddToProductQnaMutation, useGetProductQnaListQuery } =
  productsQnaAPI;
