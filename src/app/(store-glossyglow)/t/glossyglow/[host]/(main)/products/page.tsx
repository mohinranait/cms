import type { SearchParamsProps } from "@glossyglow/types/api.type";
import Link from "next/link";
import ProductsWithFilter from "@glossyglow/components/products/ProductsWithFilter";
import { Suspense } from "react";
import ProductLoadingSkeleton from "@glossyglow/components/products/LoadingSkeleton";
// import { fetchData } from "@glossyglow/utils/fetchData";

const page = async ({ searchParams }: SearchParamsProps) => {
	const resolvedSearchParams = await searchParams;
	// const [settingsRes] = await Promise.allSettled([
	//   fetchData({ api: `info/basic` }),
	// ]);

	// const settings =
	//   settingsRes.status === "fulfilled" ? settingsRes.value?.data || {} : {};

	return (
		<>
			<div className="breadcrumb breadcrumb-2 border-b lg:mt-2.5 py-4 md:py-5 md:pb-3">
				<div className="container">
					<div className="flex">
						<Link
							href={`/`}
							className="text-base text-slate-600 hover:text-secondary"
						>
							Home
						</Link>
						<Link
							href={`/products`}
							className="text-base text-slate-600 hover:text-secondary"
						>
							<p>All Products</p>
						</Link>
					</div>
				</div>
			</div>

			<Suspense fallback={<ProductLoadingSkeleton />}>
				<ProductsWithFilter customSearchParams={resolvedSearchParams} />
			</Suspense>
		</>
	);
};

export default page;
