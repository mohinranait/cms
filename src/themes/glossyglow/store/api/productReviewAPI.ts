import apiSlice from "./apiSlice";
import type { ApiResponse, PaginatedResponse } from "@glossyglow/types/api.type";
import type { Review, ReviewSummary } from "@glossyglow/types/review.type";
import type { SaleProduct } from "@glossyglow/types/order.type";

const productReviewAPI = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		//Creating new ordered products review
		addReview: builder.mutation<unknown, FormData | Record<string, unknown>>({
			query: (payload) => ({
				url: "product-review",
				method: "POST",
				body: payload,
			}),
			invalidatesTags: ["user-reviews", "product-reviews"],
		}),

		// Dashboard Orders reviews
		getUserReviews: builder.query<ApiResponse<SaleProduct[]>, void>({
			query: () => `sell-product-review`,
			providesTags: ["user-reviews"],
		}),

		// Dashboard order review show
		getUserReviewShow: builder.query<ApiResponse<SaleProduct[]>, number | string>({
			query: (orderId) => `sell-product-review/${orderId}`,
			providesTags: ["user-review-show"],
		}),

		//Get Product all reviews
		getProductReviews: builder.query<PaginatedResponse<Review>, number>({
			query: (productId) => `product-review?product_id=${productId}`,
			providesTags: ["product-reviews"],
		}),

		//Product Review Summary
		getReviewSummary: builder.query<ReviewSummary, number>({
			query: (productId) => `review-summary/${productId}`,
			providesTags: ["review-summary"],
		}),

		//Product all review images
		getReviewImages: builder.query<ApiResponse<string[]>, number>({
			query: (productId) => `review-images/${productId}`,
			providesTags: ["review-images"],
		}),

		//Product review show
		getReviewDetails: builder.query<ApiResponse<Review>, number | string>({
			query: (payload) => `review-details/${payload}`,
			providesTags: ["review-details"],
		}),

		//Product review like/dislike
		addReviewReact: builder.mutation<unknown, { comment_id: number; type: string }>({
			query: (payload) => ({
				url: "product-comment/react",
				method: "POST",
				body: payload,
			}),
			invalidatesTags: ["product-reviews", "review-details"],
		}),
	}),
});

export const {
	useAddReviewMutation,
	useGetProductReviewsQuery,
	useGetUserReviewsQuery,
	useGetUserReviewShowQuery,
	useGetReviewSummaryQuery,
	useGetReviewImagesQuery,
	useAddReviewReactMutation,
	useGetReviewDetailsQuery,
} = productReviewAPI;
