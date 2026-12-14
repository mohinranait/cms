import apiSlice from "./apiSlice";
import type { ApiResponse } from "@glossyglow/types/api.type";

const contactAPI = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    contactNow: builder.mutation<ApiResponse<unknown>, Record<string, unknown>>({
      query: (payload) => ({
        url: "contact-message",
        method: "POST",
        body: payload,
      }),
    }),
    addToNewsletter: builder.mutation<ApiResponse<unknown>, { email: string }>({
      query: (payload) => ({
        url: "newsletter",
        method: "POST",
        body: payload,
      }),
    }),
  }),
});

export const { useContactNowMutation, useAddToNewsletterMutation } = contactAPI;
