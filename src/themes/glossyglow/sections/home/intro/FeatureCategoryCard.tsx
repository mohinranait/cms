import type { Banner } from "@glossyglow/types/banner.type";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { GoArrowUpRight } from "react-icons/go";
import noImage from "@public/assets/images/no-image.png";

const FeatureCategoryCard = ({ item }: { item: Banner }) => {
  return (
    <div className="flex h-full py-6 flex-col relative justify-center border pl-10 rounded-2xl">
      <Image
        src={item?.image || noImage}
        alt={ item?.image_alt || item?.title || "Category banner"}
        width={260}
        height={260}
        sizes="(max-width: 1280px) 200px, 260px"
        className="absolute h-full aspect-square lg:hidden xl:block bottom-0 right-0 w-[160px] lg:w-[200px] xl:w-[260px] object-cover"
      />

      <div className="space-y-3 relative z-10">
        <p className="text-2xl font-bold font-title">{item?.title}</p>

        <p className="text-gray-600">{item?.title_2 || "No Content"}</p>

        <div>
          <Link
            href={item.url || "#"}
            className="bg-[var(--color-primary)] text-[var(--color-primary-text)] inline-flex items-center gap-3 font-semibold text-sm rounded-3xl pl-4 py-1.5 pr-1.5"
          >
            Shop Now
            <span className="h-7 w-7 rounded-full bg-white text-black flex items-center justify-center">
              <GoArrowUpRight />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FeatureCategoryCard;
