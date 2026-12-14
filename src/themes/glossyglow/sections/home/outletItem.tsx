import type { Outlet } from "@glossyglow/types/outlet.type";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FiMapPin, FiPhoneCall } from "react-icons/fi";
import { IoLocationOutline } from "react-icons/io5";
import { MdOutlineDoorSliding } from "react-icons/md";
import { VscTriangleRight } from "react-icons/vsc";
const noImage = 'assets/images/no-image.png'

const SliderItem = ({ outlet }: { outlet: Outlet }) => {
  return (
    <div className={`pb-12`}>
      <div className="grid md:grid-cols-2 items-center gap-5 lg:gap-10">
        <div className="">
          <Image
            src={outlet?.image || `/${noImage}`}
            width={800}
            height={600}
            alt="Images"
            className="w-full h-full rounded-lg"
          />
        </div>
        <div className="space-y-5">
          <p className="text-3xl font-bold pb-3 relative before:w-14 before:h-1 before:absolute before:left-0 before:bottom-0 before:bg-brand">
            {outlet?.title}
          </p>
          <p className="text-base text-gray-500">{outlet?.short_description}</p>
          <div className="space-y-4">
            {outlet?.open_close_time && (
              <div className="flex gap-4 ">
                <span>
                  <MdOutlineDoorSliding size={22} className="text-brand" />
                </span>
                <span>{outlet?.open_close_time}</span>
              </div>
            )}

            {outlet?.address && (
              <div className="flex gap-4 ">
                <span>
                  <FiMapPin size={22} className="text-brand" />
                </span>
                <span>{outlet?.address}</span>
              </div>
            )}

            {outlet?.phone && (
              <div className="flex gap-4 ">
                <span>
                  <FiPhoneCall size={22} className="text-brand" />
                </span>
                <span>{outlet?.phone}</span>
              </div>
            )}
            {outlet?.email && (
              <div className="flex gap-4">
                <span>
                  <IoLocationOutline size={22} className="text-brand" />
                </span>
                <span>{outlet?.email}</span>
              </div>
            )}
          </div>

          {outlet?.map_location_link && (
            <div className="pt-2">
              <Link
                href={outlet?.map_location_link || "#"}
                target="_blank"
                className="bg-brand text-white py-3 px-8 inline-flex gap-3 items-center "
              >
                View On Map <VscTriangleRight />{" "}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SliderItem;