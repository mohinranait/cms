import apiSlice from "./apiSlice";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { SearchHistory, SearchSuggestion } from "@glossyglow/types/search.type";

const searchAPI = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getPopularSearch: builder.query<ApiResponse<SearchHistory[]>, void>({
			query: () => `popular-search-histories`,
			providesTags: ["popular-search"],
		}),
		getSearchHistories: builder.query<ApiResponse<SearchHistory[]>, number | string>({
			query: (userId) => `search-histories?reference_id=${userId}`,
			providesTags: ["search-histories"],
		}),
		removeSearchHistory: builder.mutation<unknown, { historyId: number | null; userId: number | string }>({
			query: (payload) => ({
				url: `search-histories-delete/${payload.historyId}?reference_id=${payload.userId}`,
				method: "DELETE",
			}),
			invalidatesTags: ["search-histories"],
		}),
		getSearchSuggestions: builder.query<ApiResponse<SearchSuggestion[]>, string>({
			query: (searchText) => `search-suggestion?per_page=10&text=${searchText}`,
			providesTags: ["search-suggestions"],
		}),
		getFilterProducts: builder.query({
			query: ({params}) => {
				const url = `products?${params}`;
				return {
					url,
					method: "GET"
				}
			},
		}),
	}),
});

export const {
	useGetPopularSearchQuery,
	useGetSearchHistoriesQuery,
	useRemoveSearchHistoryMutation,
	useGetSearchSuggestionsQuery,
	useLazyGetSearchSuggestionsQuery,
	useGetFilterProductsQuery,
} = searchAPI;
