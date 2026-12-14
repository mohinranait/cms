import apiSlice from "./apiSlice";
import type { ApiResponse, LocalePayload } from "@glossyglow/types/api.type";
import type { Product } from "@glossyglow/types/product.type";

const visitedProductsAPI = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		addToVisited: builder.mutation<unknown, { product_id: number; date: Date }>({
			query: (payload) => ({
				url: "visit-history",
				method: "POST",
				body: payload,
			}),
			invalidatesTags: ["visited"],
		}),
		getVisitedProducts: builder.query<ApiResponse<Product[]>, LocalePayload | void>({
			query: (payload) => ({
				url: "visit-history",
				headers: {
					lang: (payload as LocalePayload | undefined)?.locale,
				},
			}),
			providesTags: ["visited"],
		}),
	}),
});

export const { useAddToVisitedMutation, useGetVisitedProductsQuery } =
	visitedProductsAPI;
