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
import getToken from "@glossyglow/utils/token";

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
      const publicKey = config?.ams.publicKey ?? "";
      // const privateKey = process.env.amsPrivateKey;
      const token = getToken();

      // Set the API key headers
      headers.set("AmsPublicKey", publicKey);
      // headers.set("AmsPrivateKey", privateKey);

      // Set the lang key headers
      // const locale = getState().common.locale;
      // console.log(locale);
      // headers.set("lang", locale);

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
    "search-histories",
    "popular-search",
    "search-suggestions",
    "brands",
    "filter-options",
    "review-summary",
    "review-images",
    "review-details",
    "product-flash-sale",
    "payment-methods",
    "affiliate-status",
    "affiliate-dashboard",
    "affiliate-products",
    "affiliate-commissions",
    "affiliate-earnings",
    "affiliate-graph",
    "order-value-discounts",
  ],
  endpoints: () => ({}),
});

export default apiSlice;
