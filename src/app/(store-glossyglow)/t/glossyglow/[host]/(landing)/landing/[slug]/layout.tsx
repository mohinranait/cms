import type { ResolvingMetadata } from "next";
import type { ReactNode } from "react";
import type { ApiResponse, ParamsProps } from "@glossyglow/types/api.type";
import type { ProductDetails } from "@glossyglow/types/product.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import { notFound } from "next/navigation";

export const generateMetadata = async (
	{ params }: ParamsProps<{ slug: string }>,
	parent: ResolvingMetadata,
) => {
	// console.log(window.location.origin);
	const parentMetaData = await parent;
	let product: Partial<ProductDetails> = {};
	try {
		const productRes = await fetchData<ApiResponse<ProductDetails>>({
			api: `products/${(await params).slug}`,
		});
		product = productRes?.data || {};

		return {
			title: `${product?.product_name} || ${parentMetaData.applicationName}`,
			description:
				product?.meta_description ||
				`${product?.product_name} a product of ${parentMetaData.applicationName}`,
			openGraph: {
				title: product?.product_name,
				description:
					product?.meta_description ||
					`${product?.product_name} a product of ${parentMetaData.applicationName}`,
				url: `/products/${product?.slug}`,
				siteName: parentMetaData.applicationName ?? undefined,
				images: product?.image ? [product.image] : [],
				type: "website",
			},
			alternates: {
				canonical: `/products/${product?.slug}`,
			},
		};
	} catch (error) {
		return notFound();
	}
};

export default async function ProductTemplateLayout({
	children,
}: {
	children: ReactNode;
}) {
	return <div>{children}</div>;
}