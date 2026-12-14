import apiSlice from "./apiSlice";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Outlet } from "@glossyglow/types/outlet.type";

const outletApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
     getOutlets: builder.query<ApiResponse<Outlet[]>, void>({
      query: () => ({
        url: "outlets",
      }),
    }),
  }),
});




export const { useGetOutletsQuery } = outletApi;