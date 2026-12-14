import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Outlet } from "@glossyglow/types/outlet.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import Link from "next/link";
import React from "react";
import OutletCard from "./_components/OutletCard";
export const metadata = {
	title: "All Outlets",
	description: "All outlets",
	openGraph: {
		title: "All outlets",
		description: "AAll outlets",
		url: `/outlets`,
	},
	alternates: {
		canonical: `/outlets`,
	},
};
const OutletsPage = async () => {
  const data = await fetchData<ApiResponse<Outlet[]>>({ api: `outlets` });
  const outlets = data?.data || [];

  return (
    <div>
      <div className="breadcrumb breadcrumb-2 mt-2.5 pb-4 pt-5">
        <div className=" border-b border-slate-200 pb-4">
          <div className="flex container gap-2 items-center">
            <Link
              href={`/`}
              className="text-base text-slate-600 hover:text-secondary"
            >
              Home
            </Link>
            <Link
              href={"/outlets"}
              className="text-base text-slate-600 hover:text-secondary"
            >
              <h1>Outlets</h1>
            </Link>
          </div>
        </div>
      </div>

      <div className=" container  mb-4 md:mb-24">
        <div className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3   md:gap-5">
          {outlets?.map((outlet, i) => (
            <OutletCard key={i} outlet={outlet} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OutletsPage;
