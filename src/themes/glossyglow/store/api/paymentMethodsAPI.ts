import apiSlice from "./apiSlice";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { PaymentMethods } from "@glossyglow/types/payment.type";

const paymentMethodsAPI = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getPaymentMethods: builder.query<ApiResponse<PaymentMethods>, void>({
			query: () => ({
				url: "info/payment-method",
			}),
			providesTags: ["payment-methods"],
		}),
	}),
});

export const { useGetPaymentMethodsQuery } = paymentMethodsAPI;
