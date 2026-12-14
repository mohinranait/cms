// Need to use the React-specific entry point to allow generating React hooks
// Important note: if we use /react entry point then we can't able to use redux in server component
import {
	createApi,
	fetchBaseQuery,
	type BaseQueryFn,
	type FetchArgs,
	type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { getBrowserStoreConfig } from "@/themes/shared/store-config-client";
import getToken from "@basic/utils/token";

/**
 * The AMS base URL and public key belong to the store being viewed, so the
 * base query reads them per request instead of from env variables.
 */
const dynamicBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = (
	args,
	api,
	extraOptions
) => {
	const config = getBrowserStoreConfig();
	return fetchBaseQuery({
		baseUrl: config?.ams.baseUrl ?? "",
		prepareHeaders: (headers) => {
			const token = getToken();
			headers.set("AmsPublicKey", config?.ams.publicKey ?? "");
			if (token) {
				headers.set("Authorization", `Bearer ${token}`);
			}
			return headers;
		},
	})(args, api, extraOptions);
};

// Define a service using a base URL and expected endpoints
export const apiSlice = createApi({
	reducerPath: "apiSlice",
	baseQuery: dynamicBaseQuery,

	tagTypes: [
		"countries",
		"user",
		"wishlist",
		"s-ticket",
		"s-ticket-type",
		"visited",
		"orders",
		"order",
		"categories",
		"popular-categories",
		"product-qna",
		"faqs",
		"user-reviews",
		"product-reviews",
		"user-review-show",
		"popular-search",
		"search-histories",
		"search-suggestions",
		"brands",
		"filter-options",
		"review-summary",
		"review-images",
		"review-details",
		"product-flash-sale",
		"payment-methods",
	],
	endpoints: () => ({}),
});

export default apiSlice;
