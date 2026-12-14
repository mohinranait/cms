import apiSlice from "./apiSlice";
import type { ApiResponse, LocalePayload } from "@glossyglow/types/api.type";
import type { SupportTicketType } from "@glossyglow/types/support-ticket.type";

const supportTicketAPI = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		addSupportTicket: builder.mutation<unknown, Record<string, unknown>>({
			query: (ticketInfo) => ({
				url: "support-ticket",
				method: "POST",
				body: ticketInfo,
			}),
			invalidatesTags: ["s-ticket"],
		}),
		getSupportTicket: builder.query<ApiResponse<unknown[]>, LocalePayload | void>({
			query: (payload) => ({
				url: "support-ticket",
				headers: {
					lang: (payload as LocalePayload | undefined)?.locale,
				},
			}),
			providesTags: ["s-ticket"],
		}),
		getSupportTicketTypes: builder.query<ApiResponse<SupportTicketType[]>, LocalePayload | void>({
			query: (payload) => ({
				url: "support-ticket-type",
				headers: {
					lang: (payload as LocalePayload | undefined)?.locale,
				},
			}),
			providesTags: ["s-ticket-type"],
		}),
	}),
});

export const {
	useAddSupportTicketMutation,
	useGetSupportTicketQuery,
	useGetSupportTicketTypesQuery,
} = supportTicketAPI;
