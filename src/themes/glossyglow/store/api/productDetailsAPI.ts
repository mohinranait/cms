import apiSlice from "./apiSlice";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { ProductDetails } from "@glossyglow/types/product.type";

const productDetailsAPI = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getProductDetails: builder.query<ApiResponse<ProductDetails>, string>({
			query: (slug) => ({
				url: `products/${slug}`,
			}),
		}),
	}),
});

export const { useGetProductDetailsQuery } = productDetailsAPI;
