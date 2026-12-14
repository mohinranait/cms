"use client";
import { useMemo } from "react";
import { useAppSelector } from "@glossyglow/store/hooks";
import useHydrated from "@glossyglow/hooks/useHydrated";
import { getPromotionFlags } from "@glossyglow/config/promotions";

/**
 * Promotion features that are on for this business (client components).
 *
 * The server never has settings in the store (ClientLoader fills them in an
 * effect), so the flags stay off until hydration is done. Otherwise a segment
 * that hydrates after ClientLoader's effect (e.g. a streamed page) renders the
 * promotions on the client but not on the server, a hydration mismatch.
 */
const usePromotionFlags = () => {
  const { settings } = useAppSelector((state) => state.common);
  const isHydrated = useHydrated();
  return useMemo(() => getPromotionFlags(isHydrated ? settings : null), [isHydrated, settings]);
};

export default usePromotionFlags;
