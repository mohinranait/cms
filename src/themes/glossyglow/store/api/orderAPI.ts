import apiSlice from "./apiSlice";
import type { LocalePayload } from "@glossyglow/types/api.type";
import type { NewOrder, OrderDetailsResponse, Sale } from "@glossyglow/types/order.type";
import type { ApiResponse } from "@glossyglow/types/api.type";

const orderAPI = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    placeAnOrder: builder.mutation<OrderDetailsResponse, { newOrder: NewOrder; isGuestCheckout: boolean }>({
      query: (payload) => ({
        url: !payload?.isGuestCheckout ? "checkout" : "guest-checkout",
        method: "POST",
        body: payload?.newOrder,
      }),
      invalidatesTags: ["orders"],
    }),
    placeIncompleteOrder: builder.mutation<unknown, Record<string, unknown>>({
      query: (payload) => ({
        url: "incomplete-order",
        method: "POST",
        body: payload,
      }),
    }),
    getOrders: builder.query<ApiResponse<Sale[]>, void>({
      query: () => `order`,
      providesTags: ["orders"],
    }),
    getOrderById: builder.query<OrderDetailsResponse, LocalePayload & { order_id: string | number }>({
      query: (payload) => ({
        url: `order/show/${payload?.order_id}`,
        headers: {
          lang: payload?.locale,
        },
      }),
      providesTags: ["order"],
    }),
    trackOrder: builder.query({
      query: (invoice_no) => ({
        url: `order/show-by-invoice/${invoice_no}`,
       
      }),
    }),
  }),
});

export const {
  usePlaceAnOrderMutation,
  usePlaceIncompleteOrderMutation,
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useTrackOrderQuery
} = orderAPI;
