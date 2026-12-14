import apiSlice from "./apiSlice";
import type { LocalePayload, PaginatedResponse } from "@glossyglow/types/api.type";
import type { Category } from "@glossyglow/types/category.type";

const categoriesAPI = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<PaginatedResponse<Category>, LocalePayload & { params?: string }>({
      query: (payload) => ({
        url: `categories?${payload.params}`,
        headers: {
          lang: payload?.locale,
        },
      }),
      providesTags: ["categories"],
    }),
    
    getPopularCategories: builder.query<PaginatedResponse<Category>, void>({
      query: () => `popular-categories?no_child=1`,
      providesTags: ["popular-categories"],
    }),
  }),
});

export const { useGetCategoriesQuery , useGetPopularCategoriesQuery} = categoriesAPI;
