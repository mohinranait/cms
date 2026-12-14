import { Suspense } from "react";
import Link from "next/link";
import ProductsWithFilter from "@basic/components/products/ProductsWithFilter";
import ProductLoadingSkeleton from "@basic/components/products/LoadingSkeleton";
import type { PageProps } from "@basic/types";

const page = async ({ searchParams }: PageProps) => {
	const resolvedSearchParams = await searchParams;

	return (
		<>
			<div className="breadcrumb breadcrumb-2 border-b mt-2.5 py-4 md:py-5 md:pb-3">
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
 			<h1 className="sr-only">All Products</h1>
			<Suspense fallback={<ProductLoadingSkeleton />}>
				<ProductsWithFilter customSearchParams={resolvedSearchParams} />
			</Suspense>
		</>
	);
};

export default page;
