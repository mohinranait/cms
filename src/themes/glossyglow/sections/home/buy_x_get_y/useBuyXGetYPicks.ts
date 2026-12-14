"use client";
import type { Barcode } from "@glossyglow/types/product.type";
import type {
  BuyXGetYGroup,
  BuyXGetYPickMap,
  PromotionProduct,
} from "@glossyglow/types/promotion.type";
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { getPickedQty } from "@glossyglow/lib/promotion";

/** Adds `delta` of a variant to a pick map; returns null when the stock does not allow it */
export const updatePickMap = (
  picks: BuyXGetYPickMap,
  product: PromotionProduct,
  barcode: Barcode,
  delta: number,
): BuyXGetYPickMap | null => {
  const newQty = (picks[barcode.id]?.quantity || 0) + delta;
  const updated = { ...picks };

  if (newQty <= 0) {
    delete updated[barcode.id];
    return updated;
  }
  if (delta > 0 && barcode.stock_qty && newQty > barcode.stock_qty) {
    toast.error(`Only ${barcode.stock_qty} available in stock for this variant`);
    return null;
  }
  updated[barcode.id] = { product, selectedBarCode: barcode, quantity: newQty };
  return updated;
};

/**
 * Free gifts picked per group of a buy x get y campaign. A group never gets
 * more than its get_qty.
 */
const useBuyXGetYPicks = (groups: BuyXGetYGroup[]) => {
  // { [groupIndex]: { [barcodeId]: { product, selectedBarCode, quantity } } }
  const [selectedFree, setSelectedFree] = useState<Record<number, BuyXGetYPickMap>>({});

  const groupCurrentCounts = useMemo(
    () => groups.map((_, idx) => getPickedQty(selectedFree[idx])),
    [groups, selectedFree],
  );

  const totalCurrentFreeCount = useMemo(
    () => groupCurrentCounts.reduce((sum, count) => sum + count, 0),
    [groupCurrentCounts],
  );

  const totalTargetFreeQty = useMemo(
    () => groups.reduce((sum, g) => sum + (Number(g.get_qty) || 0), 0),
    [groups],
  );

  const areAllFreeGoalsMet = groups.every(
    (g, idx) => (groupCurrentCounts[idx] || 0) === (Number(g.get_qty) || 0),
  );

  const handleUpdateFreeQuantity = (
    groupIndex: number,
    product: PromotionProduct,
    barcode: Barcode | null,
    delta: number,
  ) => {
    if (!barcode) return;
    const targetGroupQty = Number(groups[groupIndex]?.get_qty) || 0;
    const currentGroupMap = selectedFree[groupIndex] || {};

    // If increasing, check group quota
    if (delta > 0 && getPickedQty(currentGroupMap) + delta > targetGroupQty) {
      toast.info(
        `You can choose maximum ${targetGroupQty} free gift(s) in Bonus Pack ${groupIndex + 1}. Adjust other selections to pick this.`,
      );
      return;
    }

    const updatedGroupMap = updatePickMap(currentGroupMap, product, barcode, delta);
    if (!updatedGroupMap) return;
    setSelectedFree((prev) => ({ ...prev, [groupIndex]: updatedGroupMap }));
  };

  const resetFreePicks = () => setSelectedFree({});

  // All picked free items, over every group
  const freeItemsList = Object.values(selectedFree).flatMap((groupMap) =>
    Object.values(groupMap || {}),
  );

  return {
    selectedFree,
    groupCurrentCounts,
    totalCurrentFreeCount,
    totalTargetFreeQty,
    areAllFreeGoalsMet,
    handleUpdateFreeQuantity,
    resetFreePicks,
    freeItemsList,
  };
};

export default useBuyXGetYPicks;
