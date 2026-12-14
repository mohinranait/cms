"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import RequireAuth from "@glossyglow/components/hoks/RequireAuth";

//icons
import { FaClipboardList, FaUser } from "react-icons/fa";
import { HiHeart } from "react-icons/hi2";
import { useAppSelector } from "@glossyglow/store/hooks";
import { useGetAffiliateStatusQuery } from "@glossyglow/store/api/affiliate";
import { MdDashboard } from "react-icons/md";
import { TbAffiliate } from "react-icons/tb";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";

const DashboardLayout = ({
  children,
}: {
  children: ReactNode;
}) => {
  const { translations } = useAppSelector((state) => state.common);
  const { settings } = useAppSelector((state) => state.common);
  const activeSegment = useSelectedLayoutSegment();

  const { affiliate: isAffiliateOn } = usePromotionFlags();
  const { data: statusData } = useGetAffiliateStatusQuery(undefined, {
    skip: !isAffiliateOn,
  });
  const affiliateStatus = statusData?.data;

  const isApprovedAffiliate =
    isAffiliateOn &&
    affiliateStatus?.affiliate_status === "approved" &&
    !!affiliateStatus?.referral_code;

  const navItems: Array<{ text: string; icon: ReactNode; path: string } | false> = [
    {
      text: `${translations["dashboard"] || "Dashboard"}`,
      icon: <MdDashboard />,
      path: "/",
    },
    {
      text: `${translations["my-profile"] || "My Profile"}`,
      icon: <FaUser />,
      path: "my-profile",
    },
    {
      text: `${translations["order-history"] || "Order History"}`,
      icon: <FaClipboardList />,
      path: "my-orders",
    },
    {
      text: `${translations["wishlist"] || "My Wishlist"}`,
      icon: <HiHeart />,
      path: "my-wishlist",
    },
    isApprovedAffiliate && {
      text: `${translations["affiliate"] || "Affiliate"}`,
      icon: <TbAffiliate />,
      path: "affiliate",
    },
  ];

  return (
    <div className="bg-slate-100 pt-6">
      <div className="md:container">
        {/* <h3 className="text-center text-5xl my-28">Welcome to Dashboard</h3> */}
        <div className="bg-white border-b border-slate-200">
          <div className="md:flex  min-h-[700px]">
            <nav className="shadow-md m-2 mt-5 rounded md:p-2">
              <ul
                className="
                  flex md:flex-col
                  overflow-x-auto md:overflow-visible
                  whitespace-nowrap md:whitespace-normal
                  scrollbar-hide
                  gap-1 md:gap-0
                  px-2 md:px-0
                  md:w-[200px]
                "
              >
                {navItems
                  .filter(
                    (item): item is { text: string; icon: ReactNode; path: string } =>
                      Boolean(item),
                  )
                  .map((item, index) => (
                  <li
                    key={index}
                    className={`shrink-0 px-3 rounded md:mb-3 py-3 cursor-pointer hover:bg ${
                      activeSegment === item.path ||
                      (!activeSegment && index === 0)
                        ? "shadow-around"
                        : ""
                    }`}
                    style={{
                      backgroundColor:
                        activeSegment === item.path ||
                        (!activeSegment && index === 0)
                          ? settings?.colors?.primary
                          : "transparent",
                      color:
                        activeSegment === item.path ||
                        (!activeSegment && index === 0)
                          ? settings?.colors?.primary_text
                          : "black",
                    }}
                  >
                    <Link
                      href={`/dashboard/${item.path}`}
                      className="flex items-center gap-2"
                    >
                      <span className="text-sm md:hidden">{item.icon}</span>
                      <span className="hidden sm:inline md:inline text-sm md:text-base">
                        {item.text}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="w-full shadow-md md:m-2 overflow-auto scrollbar-hide rounded max-h-[700px]">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequireAuth(DashboardLayout);
