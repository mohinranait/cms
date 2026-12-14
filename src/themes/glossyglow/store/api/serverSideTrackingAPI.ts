import apiSlice from "./apiSlice";
import type { TrackingPayload } from "@glossyglow/types/tracking.type";

const serverSideTrackingAPI = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		addToTracking: builder.mutation<unknown, TrackingPayload>({
			query: (payload) => ({
				url: "server-side-tracking",
				method: "POST",
				body: payload,
				credentials: "include"
			}),
		}),
	}),
});

export const {
	useAddToTrackingMutation,
} = serverSideTrackingAPI;
