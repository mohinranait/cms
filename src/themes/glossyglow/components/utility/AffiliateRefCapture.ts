"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAppDispatch } from "@glossyglow/store/hooks";
import { setAffiliateReferralCode } from "@glossyglow/store/slices/cartSlice";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";

export default function AffiliateRefCapture(): null {
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { affiliate: isAffiliateOn } = usePromotionFlags();

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref && isAffiliateOn) {
      // Always overwrite — the latest shared link a customer arrives with wins
      dispatch(setAffiliateReferralCode(ref));
    }
  }, [searchParams, dispatch, isAffiliateOn]);

  return null;
}