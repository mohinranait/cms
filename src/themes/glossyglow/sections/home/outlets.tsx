import { sectionText, type SectionText } from "@/themes/shared/section-text";

import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Outlet } from "@glossyglow/types/outlet.type";
import type { PartialSettings } from "@glossyglow/types/settings.type";
import { cn } from "@glossyglow/utils";
import OutletCard from "@/app/(store-glossyglow)/t/glossyglow/[host]/(main)/outlets/_components/OutletCard";
import Link from "next/link";
import { GoArrowUpRight } from "react-icons/go";

import ShowroomSlider from "./ShowroomSlider";
import { fetchData } from "@glossyglow/lib/fetch-data";

const OurOutlets = async ({ settings, text }: { settings?: PartialSettings; text?: SectionText }) => {
  const { data: outlets } =
    (await fetchData<ApiResponse<Outlet[]>>({
      api: "outlets",
      revalidate: 3600 * 24,
    })) || {};


  if(!outlets || outlets.length === 0) {
    return null;
  }

  return (
    <section>
      <div className={cn("py-6 ")}>
        <h3 className={cn("text-4xl font-normal text-center mb-1 text-black")}>
          {sectionText(text, "title", "Our Store Locations")}
        </h3>
        <p className={cn("text-lg text-center text-gray-600")}>
         {sectionText(text, "subtitle", "Visit. Explore. Shop with Confidence.")}
        </p>
      </div>
      <div className="container pb-4 mx-auto px-3 ">
        <div className="mb-12 hidden lg:grid grid-cols-1 gap-4 lg:grid-cols-3  md:gap-5">
          {outlets?.slice(0, 3)?.map((outlet, i) => (
            <OutletCard key={i} outlet={outlet} />
          ))}
        </div>
        {outlets?.length > 3 && (
          <div className=" hidden lg:flex justify-center">
            <Link
              href={"/outlets"}
              className="flex items-center gap-3 font-semibold text-sm rounded-3xl pl-4 py-1.5 pr-1.5"
              style={{
                backgroundColor: settings?.colors?.primary,
                color: settings?.colors?.primary_text,
              }}
            >
              Show More
              <span className="h-7 w-7 rounded-full bg-white text-black flex items-center justify-center">
                <GoArrowUpRight />
              </span>
            </Link>
          </div>
        )}
        <ShowroomSlider outlets={outlets} />
      </div>
    </section>
  );
};

export default OurOutlets;
