import apiSlice from "./apiSlice";
import type { ApiResponse, LocalePayload } from "@glossyglow/types/api.type";
import type { Product } from "@glossyglow/types/product.type";

const wishListAPI = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		addToWishList: builder.mutation<unknown, { product_id: number }>({
			query: (productInfo) => ({
				url: "wishlist",
				method: "POST",
				body: productInfo,
			}),
			invalidatesTags: ["wishlist"],
		}),
		getWishList: builder.query<ApiResponse<Product[]>, LocalePayload>({
			query: (payload) => ({
				url: `wishlist`,
				headers: {
					lang: payload.locale || "en",
				},
			}),
			providesTags: ["wishlist"],
		}),
		removeFromWishList: builder.mutation<unknown, number>({
			query: (productId) => ({
				url: `wishlist/${productId}`,
				method: "DELETE",
			}),
			invalidatesTags: ["wishlist"],
		}),
	}),
});

export const {
	useAddToWishListMutation,
	useGetWishListQuery,
	useRemoveFromWishListMutation,
} = wishListAPI;
