'use client'
import type { Banner } from "@glossyglow/types/banner.type";
import type { PartialSettings } from "@glossyglow/types/settings.type";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import noImage from "@public/assets/images/no-image.png";
import { GoArrowUpRight } from "react-icons/go";
import { useAppSelector } from "@glossyglow/store/hooks";

interface UniverseCardProps {
  item: Banner;
  className?: string;
  settings?: PartialSettings;
}

const UniverseCard = ({ item, className = "" }: UniverseCardProps) => {
   const { settings } = useAppSelector((state) => state.common);
  
  return (
    <div
      key={item?.id}
      className={` aspect-square rounded-2xl border overflow-hidden bg-black relative ${className}`}
    >
      <Image
        src={item?.image || noImage}
        alt={item?.title || "Category banner"}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
        className="w-full h-full object-cover"
      />

      <Link href={item?.url || "/"} as={item?.url ? `${item?.url}` : undefined}>
        <div className="absolute bottom-8 left-8 right-8 p-4 bg-white rounded-2xl flex gap-2 items-center">
          <div className="space-y-1">
            {item?.offer_text && (
              <p className="text-xs inline-block px-2 py-0.5 bg-black text-white rounded-full">
                {item?.offer_text}
              </p>
            )}
            <p className="text-2xl font-semibold line-clamp-1 font-title">
              {item?.title}
            </p>
            {item?.title_2 && <p className="text-sm">{item?.title_2}</p>}
            <div>
              <span
                className="bg-[var(--color-primary)] text-[var(--color-primary-text)] inline-flex items-center gap-3 font-semibold text-xs rounded-3xl pl-3 py-0.5 pr-0.5 cursor-pointer"
              >
                Shop Now
                <span className="h-7 w-7 rounded-full bg-white text-black flex items-center justify-center">
                  <GoArrowUpRight />
                </span>
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default UniverseCard;
