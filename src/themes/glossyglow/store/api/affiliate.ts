import apiSlice from "./apiSlice";
import type { ApiResponse, PaginatedResponse } from "@glossyglow/types/api.type";
import type {
  AffiliateCommission,
  AffiliateEarnings,
  AffiliateProduct,
  AffiliateStatus,
  UserDashboardStats,
} from "@glossyglow/types/affiliate.type";

interface LocalePayload {
  locale?: string;
}

const affiliateAPI = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    joinAffiliate: builder.mutation<ApiResponse<unknown>, void>({
      query: () => ({
        url: "affiliate/join",
        method: "POST",
      }),
      invalidatesTags: ["user", "affiliate-status"],
    }),
    getAffiliateStatus: builder.query<ApiResponse<AffiliateStatus>, LocalePayload | void>({
      query: (payload) => ({
        url: `affiliate/status`,
        headers: {
          lang: (payload as LocalePayload | undefined)?.locale || "en",
        },
      }),
      providesTags: ["affiliate-status"],
    }),
    getDashboard: builder.query<ApiResponse<UserDashboardStats>, LocalePayload | void>({
      query: (payload) => ({
        url: `affiliate/dashboard`,
        headers: {
          lang: (payload as LocalePayload | undefined)?.locale || "en",
        },
      }),
      providesTags: ["affiliate-dashboard"],
    }),
    getAffiliateProducts: builder.query<
      PaginatedResponse<AffiliateProduct>,
      LocalePayload & { page?: number; search?: string }
    >({
      query: (payload) => {
        const params = new URLSearchParams();
        if (payload?.page) params.set("page", payload.page as unknown as string);
        if (payload?.search) params.set("text", payload.search); // <-- confirm param name with backend
        const qs = params.toString();
        return {
          url: `affiliate/products${qs ? `?${qs}` : ""}`,
          headers: {
            lang: (payload as LocalePayload | undefined)?.locale || "en",
          },
        };
      },
      providesTags: ["affiliate-products"],
    }),
    getAffiliateCommissions: builder.query<
      PaginatedResponse<AffiliateCommission>,
      LocalePayload & { page?: number }
    >({
      query: (payload) => ({
        url: `affiliate/commissions${payload?.page ? `?page=${payload.page}` : ""}`,
        headers: {
          lang: (payload as LocalePayload | undefined)?.locale || "en",
        },
      }),
      providesTags: ["affiliate-commissions"],
    }),
    getAffiliateEarnings: builder.query<ApiResponse<AffiliateEarnings>, LocalePayload | void>({
      query: (payload) => ({
        url: `affiliate/earnings`,
        headers: {
          lang: (payload as LocalePayload | undefined)?.locale || "en",
        },
      }),
      providesTags: ["affiliate-earnings"],
    }),
    getAffiliateGraph: builder.query<
      ApiResponse<Record<string, unknown>>,
      LocalePayload & { searchQuery?: string }
    >({
      query: (payload) => ({
        url: `affiliate/graph?${payload?.searchQuery || ""}`,
        headers: {
          lang: (payload as LocalePayload | undefined)?.locale || "en",
        },
      }),
      providesTags: ["affiliate-graph"],
    }),
  }),
});

export const {
  useJoinAffiliateMutation,
  useGetAffiliateStatusQuery,
  useGetDashboardQuery,
  useGetAffiliateProductsQuery,
  useGetAffiliateCommissionsQuery,
  useGetAffiliateEarningsQuery,
  useGetAffiliateGraphQuery,
} = affiliateAPI;