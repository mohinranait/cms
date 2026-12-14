import apiSlice from "./apiSlice";
import type { FilterOptions } from "@glossyglow/types/product.type";

const filterOptionsAPI = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getFilterOptionsByCategory: builder.query<FilterOptions, { searchQuery: string; locale?: string }>({
			query: (payload) => ({
				url: `search-summary?${payload.searchQuery}`,
				headers: {
					lang: payload?.locale,
				},
			}),
			providesTags: ["filter-options"],
		}),
	}),
});

export const { useGetFilterOptionsByCategoryQuery } = filterOptionsAPI;
