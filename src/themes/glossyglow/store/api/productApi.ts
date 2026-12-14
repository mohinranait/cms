import apiSlice from "./apiSlice";
import type { ApiResponse, PaginatedResponse } from "@glossyglow/types/api.type";
import type { Product } from "@glossyglow/types/product.type";
import type { Slider } from "@glossyglow/types/slider.type";

interface LocalePayload {
  locale?: string;
}

const productApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMostLovedProducts: builder.query<
      PaginatedResponse<Product>,
      LocalePayload & { searchQuery?: string }
    >({
      query: (payload) => ({
        url: `most-loved-product?${payload?.searchQuery}`,
        headers: {
          lang: payload?.locale,
        },
      }),
    }),
    getDynamicFetching : builder.query<
      // the response depends on the api that is passed
      PaginatedResponse<Product> & Record<string, unknown>,
      LocalePayload & { api: string }
    >({
      query: (payload) => ({
        url : `${payload?.api}`,
        headers: {
          lang: payload?.locale || "en",
        }
      })
    }),
    getSliders: builder.query<ApiResponse<Slider[]>, LocalePayload | void>({
      query: (payload) => ({
        url: "sliders",
        headers: {
          lang: (payload as LocalePayload | undefined)?.locale || "en",
        },
      }),
    }),
  }),
});

export const { useGetMostLovedProductsQuery, useGetDynamicFetchingQuery,useGetSlidersQuery, } = productApi;
