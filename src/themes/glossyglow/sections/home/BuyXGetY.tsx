import type { Translations } from "@glossyglow/types/translation.type";
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { BuyXGetYCampaign as Campaign } from "@glossyglow/types/promotion.type";
import React from "react";
import { fetchData } from "@glossyglow/lib/fetch-data";
import BuyXGetYCampaign from "./buy_x_get_y/BuyXGetYCampaign";

interface BuyXGetYProps {
  headerColor?: string;
  primaryText?: string;
  translations: Translations;
}

/**
 * BuyXGetY Section (Server Component)
 * Fetches active Buy X Get Y promotions and renders a dedicated interactive campaign section
 * for each promotion campaign returned by the API.
 */
const BuyXGetY = async ({ headerColor, primaryText, translations }: BuyXGetYProps) => {
  const data = await fetchData<ApiResponse<Campaign[]>>({ api: "promotion/buy-x-get-y-s" });
  const promotions = data?.data || [];

  if (!Array.isArray(promotions) || promotions.length === 0) {
    return null;
  }

  return (
    <div className="buy-x-get-y-sections space-y-10">
      {promotions.map((campaign) => (
        <BuyXGetYCampaign
          key={campaign.id}
          campaign={campaign}
          headerColor={headerColor}
          primaryText={primaryText}
          translations={translations}
        />
      ))}
    </div>
  );
};

export default BuyXGetY;
