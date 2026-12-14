import apiSlice from "./apiSlice";
import type { PaginatedResponse } from "@glossyglow/types/api.type";
import type { Brand } from "@glossyglow/types/brand.type";

const brandsAPI = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getBrands: builder.query<PaginatedResponse<Brand>, string | void>({
      query: (params) => ({
        url: `brands?${params}`,
        // headers: {
        //   lang: params?.locale,
        // },
      }),
      providesTags: ["brands"],
    }),
  }),
});

export const { useGetBrandsQuery } = brandsAPI;
