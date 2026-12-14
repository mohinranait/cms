import type { ReactNode } from "react";
import type { ApiResponse, ParamsProps } from "@glossyglow/types/api.type";
import type { Category } from "@glossyglow/types/category.type";
import { fetchData } from "@glossyglow/lib/fetch-data";

export const generateMetadata = async ({
	params,
}: ParamsProps<{ category_slug: string }>) => {
	const { category_slug } = await params;

	const [categoryResponse] = await Promise.allSettled([
		fetchData<ApiResponse<Category>>({ api: `category/${category_slug}` }),
	]);

	const category =
		categoryResponse.status === "fulfilled"
			? categoryResponse.value?.data || ({} as Category)
			: ({} as Category);

	const title =
		category.meta_title ? category.meta_title : category.category_name;

	const description =
		category.meta_description
			? category.meta_description
			: category?.category_name;

	return {
		title,
		description,
		openGraph: {
			title,
			description,
			url: `/categories/${category_slug}`,
		},
		alternates: {
			canonical: `/categories/${category_slug}`,
		},
	};
};

export default function CategoryLayout({ children }: { children: ReactNode }) {
	return <div>{children}</div>;
}
