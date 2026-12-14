import apiSlice from "./apiSlice";
import type { ApiResponse, LocalePayload } from "@glossyglow/types/api.type";
import type { Faq } from "@glossyglow/types/faq.type";

const categoriesAPI = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFaqs: builder.query<ApiResponse<Faq[]>, LocalePayload | void>({
      query: (payload) => ({
        url: "faqs",
        headers: {
          lang: (payload as LocalePayload | undefined)?.locale,
        },
      }),
      providesTags: ["faqs"],
    }),
  }),
});

export const { useGetFaqsQuery } = categoriesAPI;
