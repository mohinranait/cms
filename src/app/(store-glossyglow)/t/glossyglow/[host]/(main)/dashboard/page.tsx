"use client";
import type { ReactNode } from "react";
import type { ApiError } from "@glossyglow/types/api.type";
import type { SiteColors } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import type { User } from "@glossyglow/types/user.type";
import React, { useState } from "react";
import { useAppSelector } from "@glossyglow/store/hooks";
import { toast } from "react-toastify";

import {
  useGetAffiliateStatusQuery,
  useGetDashboardQuery,
  useGetAffiliateEarningsQuery,
  useGetAffiliateCommissionsQuery,
  useJoinAffiliateMutation,
} from "@glossyglow/store/api/affiliate";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";
import { siteConfig } from "@glossyglow/config/site";
import { getFormattedDate } from "@glossyglow/utils/format-date";
import ItemsListLoader from "@glossyglow/components/elements/loaders/ItemsListLoader";

// ** Icons
import {
  HiOutlineShoppingBag,
  HiOutlineBanknotes,
  HiOutlineClock,
  HiOutlineCheckCircle,
} from "react-icons/hi2";
import { FaRegCopy, FaUserPlus } from "react-icons/fa6";
import NoItems from "./_components/NoItems";

// -------------------------------------------------------------
// Small stat card used across the two stat rows
// -------------------------------------------------------------
interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  colors?: Partial<SiteColors>;
}

const StatCard = ({ icon, label, value, colors }: StatCardProps) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
    <div
      className="h-12 w-12 shrink-0 rounded-xl flex items-center justify-center"
      style={{
        backgroundColor: `${colors?.primary || "#222"}1A`, // ~10% tint
        color: colors?.primary || "#222",
      }}
    >
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <h3 className="text-xl font-bold text-slate-900 mt-0.5">{value}</h3>
    </div>
  </div>
);

// -------------------------------------------------------------
// Shown when the logged in user hasn't joined the affiliate
// program yet (no referral_code / status !== approved)
// -------------------------------------------------------------
interface BecomeAffiliateCTAProps {
  colors?: Partial<SiteColors>;
  translations: Translations;
  isPending: boolean;
  user: User | null;
}

const BecomeAffiliateCTA = ({ colors, translations, isPending, user }: BecomeAffiliateCTAProps) => {
  const [joinAffiliate, { isLoading }] = useJoinAffiliateMutation();

  const isProfileComplete = !!(
    user?.name?.trim() &&
    (user?.phone || user?.alt_phone_no) &&
    user?.address?.trim()
  );

  const handleJoin = async () => {
    if (!isProfileComplete) {
      toast.error(
        translations["complete-profile-first"] ||
          "Please complete your profile first before joining the affiliate program.",
      );
      return;
    }
    try {
      await joinAffiliate().unwrap();
      toast.success(
        translations["affiliate-join-success"] ||
          "Congratulations! Your request has been submitted. You will be notified once approved.",
      );
    } catch (error) {
      const apiError = error as ApiError;
      toast.error(
        apiError?.data?.message ||
          translations["affiliate-join-failed"] ||
          "Failed to join affiliate program",
      );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
      <div
        className="h-16 w-16 rounded-full flex items-center justify-center mb-5"
        style={{
          backgroundColor: `${colors?.primary || "#222"}1A`,
          color: colors?.primary || "#222",
        }}
      >
        <FaUserPlus size={26} />
      </div>
      <h2 className="text-2xl font-bold font-title text-slate-900 mb-2">
        {translations["become-an-affiliate"] || "Become an Affiliate"}
      </h2>
      <p className="text-slate-500 max-w-md mb-6">
        {isPending
          ? translations["pending-approval"] ||
            "Your application is pending approval."
          : translations["affiliate-cta-description"] ||
            "Join our affiliate program to earn commission by sharing our products with your audience."}
      </p>
      {!isPending && (
        <button
          onClick={handleJoin}
          disabled={isLoading}
          className="px-8 py-3 rounded-lg font-semibold active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: colors?.primary,
            color: colors?.primary_text,
          }}
        >
          {isLoading
            ? translations["please-wait"] || "Please wait..."
            : translations["join-now"] || "Join Now"}
        </button>
      )}
    </div>
  );
};

// -------------------------------------------------------------
// Main Dashboard
// -------------------------------------------------------------
const Dashboard = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { translations, settings } = useAppSelector((state) => state.common);
  const colors = settings?.colors;
  const [copied, setCopied] = useState(false);

  const { affiliate: isAffiliateOn } = usePromotionFlags();
  const { data: statusData, isLoading: statusLoading } =
    useGetAffiliateStatusQuery(undefined, { skip: !isAffiliateOn });
  const affiliateStatus = statusData?.data;

  const isApprovedAffiliate =
    isAffiliateOn &&
    affiliateStatus?.affiliate_status === "approved" &&
    !!affiliateStatus?.referral_code;

  const isPendingAffiliate =
    !!affiliateStatus?.referral_code &&
    affiliateStatus?.affiliate_status === "pending";

  const { data: dashboardData, isLoading: dashboardLoading } =
    useGetDashboardQuery(undefined);
  const dashboard = dashboardData?.data || {};

  const { data: earningsData, isLoading: earningsLoading } =
    useGetAffiliateEarningsQuery(undefined, { skip: !isApprovedAffiliate });
  const earnings = earningsData?.data || {};

  const { data: commissionsData, isLoading: commissionsLoading } =
    useGetAffiliateCommissionsQuery(
      { page: 1 },
      { skip: !isApprovedAffiliate },
    );
  const commissions = commissionsData?.data || [];

  const handleCopyCode = () => {
    if (!affiliateStatus?.referral_code) return;
    navigator.clipboard.writeText(affiliateStatus.referral_code);
    setCopied(true);
    toast.success(translations["copied"] || "Referral code copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  // ---- Loading (status check) ----
  if (statusLoading) {
    return (
      <div className="md:px-10 px-3 pt-6 pb-8">
        <ItemsListLoader noImage={true} numItems={3} viewBoxWidth={900} />
      </div>
    );
  }

  return (
    <div className="md:px-10 px-3 pt-3 md:pt-6 pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-slate-900 text-2xl font-bold font-title">
            {translations["dashboard"] || "Dashboard"}
          </h2>
          <p className="text-slate-500 mt-1">
            {translations["welcome-back"] || "Welcome back"}, {user?.name}
          </p>
        </div>

        {/* Referral code chip */}
        {/* {affiliateStatus.referral_code && isApprovedAffiliate ? (
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm w-fit">
            <span className="text-sm text-slate-500">
              {translations["referral-code"] || "Referral Code"}:
            </span>
            <span className="font-bold font-mono text-slate-900">
              {affiliateStatus.referral_code}
            </span>
            <button
              onClick={handleCopyCode}
              className="ml-2 flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
            >
              <FaRegCopy />
              {copied
                ? translations["copied"] || "Copied!"
                : translations["copy"] || "Copy"}
            </button>
          </div>
        ) : null} */}
      </div>

      {/* Order stats */}
      {dashboardLoading ? (
        <ItemsListLoader noImage={true} numItems={1} viewBoxWidth={900} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <StatCard
            icon={<HiOutlineShoppingBag size={22} />}
            label={translations["total-orders"] || "Total Orders"}
            value={dashboard.total_order?.toLocaleString() ?? "0"}
            colors={colors}
          />
          <StatCard
            icon={<HiOutlineCheckCircle size={22} />}
            label={translations["total-paid"] || "Total Paid"}
            value={`${siteConfig.currency.shortForm}${dashboard.total_paid?.toLocaleString() ?? "0"}`}
            colors={colors}
          />
          <StatCard
            icon={<HiOutlineClock size={22} />}
            label={translations["total-due"] || "Total Due"}
            value={`${siteConfig.currency.shortForm}${dashboard.total_due?.toLocaleString() ?? "0"}`}
            colors={colors}
          />
        </div>
      )}
      {!isAffiliateOn ? null : !isApprovedAffiliate ? (
        <div className="md:px-10 px-3 pt-6 pb-8">
          <BecomeAffiliateCTA
            colors={colors}
            translations={translations}
            isPending={isPendingAffiliate}
            user={user}
          />
        </div>
      ) : (
        <>
          {/* Earnings stats */}
          <h3 className="text-lg font-bold text-slate-900 mb-3">
            {translations["earnings-overview"] || "Earnings Overview"}
          </h3>
          {earningsLoading ? (
            <ItemsListLoader noImage={true} numItems={1} viewBoxWidth={900} />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={<HiOutlineBanknotes size={22} />}
                label={translations["total-earned"] || "Total Earned"}
                value={`${siteConfig.currency.shortForm}${earnings.total_earned ?? 0}`}
                colors={colors}
              />
              <StatCard
                icon={<HiOutlineClock size={22} />}
                label={translations["total-pending"] || "Pending"}
                value={`${siteConfig.currency.shortForm}${earnings.total_pending ?? 0}`}
                colors={colors}
              />
              <StatCard
                icon={<HiOutlineCheckCircle size={22} />}
                label={translations["total-received"] || "Received"}
                value={`${siteConfig.currency.shortForm}${earnings.total_received ?? 0}`}
                colors={colors}
              />
              <StatCard
                icon={<HiOutlineBanknotes size={22} />}
                label={translations["total-receivable"] || "Receivable"}
                value={`${siteConfig.currency.shortForm}${earnings.total_receivable ?? 0}`}
                colors={colors}
              />
            </div>
          )}

          {/* Recent commissions table */}
          <h3 className="text-lg font-bold text-slate-900 mb-3">
            {translations["recent-commissions"] || "Recent Commissions"}
          </h3>

          {commissionsLoading ? (
            <ItemsListLoader
              itemHeight={70}
              numItems={3}
              noImage={true}
              viewBoxWidth={900}
            />
          ) : commissions.length ? (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-x-auto">
              <table className="min-w-full text-sm text-left">
                <thead
                  className="text-xs uppercase"
                  style={{
                    backgroundColor: colors?.primary,
                    color: colors?.primary_text,
                  }}
                >
                  <tr>
                    <th className="px-5 py-3">
                      {translations["s/n"] || "S/N"}
                    </th>
                    <th className="px-5 py-3">
                      {translations["date"] || "Date"}
                    </th>
                    <th className="px-5 py-3 text-right">
                      {translations["customer-name"] || "Customer Name"}
                    </th>
                    <th className="px-5 py-3">
                      {translations["product"] || "Product"}
                    </th>
                    <th className="px-5 py-3">
                      {translations["order-value"] || "Order Value"}
                    </th>
                    <th className="px-5 py-3 text-right">
                      {translations["commission-earned"] || "Commission Earned"}
                    </th>
                    <th className="px-5 py-3 text-right">
                      {translations["paid-amount"] || "Paid Amount"}
                    </th>
                    <th className="px-5 py-3 text-right">
                      {translations["pending-amount"] || "Pending Amount"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {commissions.map((row, index) => (
                    <tr key={row.id} className="border-t border-slate-100">
                      <td className="px-5 py-3 font-medium text-slate-700">
                        {index + 1}
                      </td>
                      <td className="px-5 py-3 text-slate-500">
                        {getFormattedDate(row.created_at)}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-slate-900">
                        {row.customer_name || "-"}
                      </td>
                      <td className="px-5 py-3 text-slate-700">
                        {row.product_name} - ({row.barcode})
                      </td>
                      <td className="px-5 py-3 text-slate-700">
                        {siteConfig.currency.shortForm}
                        {row.price}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-slate-900">
                        {siteConfig.currency.shortForm} {row.commission_amount}{" "}
                        (
                        {row.price
                          ? ((row.commission_amount / row.price) * 100).toFixed(
                              2,
                            )
                          : "0.00"}
                        %)
                      </td>

                      <td className="px-5 py-3 text-right text-red-500">
                        {siteConfig.currency.shortForm}
                        {row.paid_amount}
                      </td>
                      <td className="px-5 py-3 text-right text-green-500">
                        {siteConfig.currency.shortForm}
                        {row.due_amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <NoItems
              title={translations["no-commissions"] || "No Commissions Yet"}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
