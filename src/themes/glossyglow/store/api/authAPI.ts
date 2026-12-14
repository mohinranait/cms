import apiSlice from "./apiSlice";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Country, LoginResponse, User } from "@glossyglow/types/user.type";

const authAPI = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCountries: builder.query<ApiResponse<Country[]>, void>({
      query: () => `countries`,
      providesTags: ["countries"],
    }),
    otpLogin: builder.mutation<LoginResponse, Record<string, unknown>>({
      query: (loginData) => ({
        url: "login-phone",
        method: "POST",
        body: loginData,
      }),
      invalidatesTags: ["user"],
    }),
    verifyOtp: builder.mutation<LoginResponse, Record<string, unknown>>({
      query: (otpData) => ({
        url: "verify-otp",
        method: "POST",
        body: otpData,
      }),
      invalidatesTags: ["user"],
    }),
    getUser: builder.query<ApiResponse<User>, void>({
      query: () => `user`,
      providesTags: ["user"],
    }),
    updateProfile: builder.mutation<unknown, FormData>({
      query: (payload) => ({
        url: "update-profile",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["user"],
    }),
  }),
});

export const {
  useGetCountriesQuery,
  useOtpLoginMutation,
  useVerifyOtpMutation,
  useGetUserQuery,
  useUpdateProfileMutation,
} = authAPI;
