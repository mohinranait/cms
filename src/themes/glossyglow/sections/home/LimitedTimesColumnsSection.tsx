import { sectionText, type SectionText } from "@/themes/shared/section-text";

import type { Category } from "@glossyglow/types/category.type";
import type { Product } from "@glossyglow/types/product.type";
import type { PartialSettings } from "@glossyglow/types/settings.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import Image from "next/image";
import React from "react";
import { GoArrowUpRight } from "react-icons/go";
import VerticalProductColumn from "./VerticalProductColumn";
import Link from "next/link";
import noImage from "@public/assets/images/no-image.png";
// import { useGetDynamicFetchingQuery } from "@glossyglow/store/api/productApi";

interface LimitedTimeDealsResponse {
  top_rate?: Product[];
  top_item?: Product[];
  category?: Partial<Category>;
}

const LimitedTimesColumnsSection = async ({
  settings,
  text,
}: {
  settings?: PartialSettings;
  text?: SectionText;
}) => {
  // const { data: settings  } = (await fetchData({ api: "info/basic" })) || {};
  const newData = await fetchData<LimitedTimeDealsResponse>({
    api: "limited-time-deals",
  });
  // const { settings } = useSelector((state) => state.common);
  // const { data, isLoading } = useGetDynamicFetchingQuery({
  //   api: "limited-time-deals",
  // });
  // console.log({ newData });

  const { top_rate = [], top_item = [], category = {} as Partial<Category> } = newData || {};
  const banner: Partial<Category> = category || {};

  return (
    <section className="py-5">
      <div className="container">
       
          <div
            className=" rounded-3xl"
            style={{
              backgroundColor: `color-mix(in srgb, ${settings?.colors?.secondary} 10%, transparent)`,
            }}
          >
            <div className="flex justify-between items-center">
              <div>
                <div className="md:bg-white md:min-h-[60px] pr-20 pl-4 pt-3 md:pt-0 md:pb-2  relative">
                  <span className="hidden md:block w-7 h-7 rounded-full bg-transparent absolute left-0 -bottom-7 shadow-[-9px_-9px_0px] shadow-white "></span>

                  <Image
                    src={"/shape.png"}
                    className=" hidden md:block absolute h-full -right-20 w-20 "
                    height={100}
                    width={100}
                    alt="Image"
                  />
                  <p className="font-title text-lg md:text-2xl font-semibold">
                    Limited Time Deals
                  </p>
                  <p className="text-sm text-gray-700 mb-1 ">
                    Exclusive Beauty Offers at Special Prices
                  </p>
                </div>
              </div>
              <div className="hidden items-center pr-5 gap-2 lg:flex">
                <Link
                  href={"/products"}
                  className="flex items-center gap-3 font-semibold text-sm rounded-3xl pl-4 py-1.5 pr-1.5"
                  style={{
                    backgroundColor: settings?.colors?.primary,
                    color: settings?.colors?.primary_text,
                  }}
                >
                  {sectionText(text, "buttonText", "View All Products")}
                  <span className="h-7 w-7 rounded-full bg-white text-black flex items-center justify-center">
                    <GoArrowUpRight />
                  </span>
                </Link>
              </div>
            </div>
            <div className="grid lg:grid-cols-3 p-5 gap-5">
              <div className="flex items-center justify-center ">
                <div className="bg-white p-6 rounded-2xl w-full h-full ">
                  <div className="">
                    <Image
                      width={400}
                      height={400}
                      alt={banner?.category_name || "Special offer category"}
                      sizes="(max-width: 768px) 100vw, 400px"
                      src={banner?.image || noImage}
                      className="mx-auto aspect-square rounded-2xl object-cover"
                    />
                  </div>
                  <div className="space-y-3 pt-4">
                    <p className="text-2xl font-semibold text-center font-title">
                      {banner?.category_name}
                    </p>
                    {/* Plain text: slicing HTML can cut a tag in half */}
                    <p className="text-center line-clamp-2">
                      {stripHtml(banner?.description).slice(0, 100)}
                    </p>
                    <div className="flex justify-center">
                      <Link
                        href={banner?.slug ? `/categories/${banner.slug}` : "/products"}
                        className="bg-[var(--color-primary)] text-[var(--color-primary-text)] flex items-center gap-3 font-semibold text-sm rounded-3xl pl-4 py-1.5 pr-1.5"
                      >
                        Explore Wellness
                        <span className="h-7 w-7 rounded-full bg-white text-black flex items-center justify-center">
                          <GoArrowUpRight />
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              {top_rate?.length ? (
                <VerticalProductColumn
                  products={top_rate}
                  title={sectionText(text, "leftTitle", "Top Rate")}
                  column={1}
                />
              ) : (
                <div>Loading...</div>
              )}
              {top_item?.length ? (
                <VerticalProductColumn
                  products={top_item}
                  title={sectionText(text, "rightTitle", "Top Items")}
                  column={2}
                />
              ) : (
                <div>Loading....</div>
              )}
            </div>
          </div>
 
      </div>
    </section>
  );
};

export default LimitedTimesColumnsSection;

function stripHtml(html?: string | null): string {
  return (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
