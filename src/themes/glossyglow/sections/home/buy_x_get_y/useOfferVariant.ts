"use client";
import type { Barcode } from "@glossyglow/types/product.type";
import type { BuyXGetYPickMap, PromotionProduct } from "@glossyglow/types/promotion.type";
import { useMemo, useState } from "react";

/**
 * Color/size selection of a product card in a buy x get y offer, and the
 * quantities already picked for each of its variants.
 */
const useOfferVariant = (
  product: PromotionProduct,
  selectedItemsMap: BuyXGetYPickMap,
) => {
  const barcodes = useMemo(() => product?.barcodes || [], [product?.barcodes]);

  // Find unique colors & sizes
  const uniqueColors = useMemo(
    () => Array.from(new Set(barcodes.map((b) => b.color).filter(Boolean))),
    [barcodes],
  );
  const uniqueSizes = useMemo(
    () => Array.from(new Set(barcodes.map((b) => b.size).filter(Boolean))),
    [barcodes],
  );

  // Default active variant: first with stock > 0, or first barcode
  const [activeBarcodeId, setActiveBarcodeId] = useState<number | null>(() => {
    const inStock = barcodes.find((b) => (b.stock_qty || 0) > 0);
    return inStock?.id || barcodes[0]?.id || null;
  });

  const activeBarcode: Barcode | null = useMemo(
    () => barcodes.find((b) => b.id === activeBarcodeId) || barcodes[0] || null,
    [barcodes, activeBarcodeId],
  );

  // Quantity currently selected for the ACTIVE barcode
  const activeQuantity = activeBarcode
    ? selectedItemsMap[activeBarcode.id]?.quantity || 0
    : 0;

  // Total quantity selected for THIS product across all barcodes
  const totalProductQuantity = useMemo(
    () => barcodes.reduce((sum, b) => sum + (selectedItemsMap[b.id]?.quantity || 0), 0),
    [barcodes, selectedItemsMap],
  );

  // List of all variants of this product that have quantity > 0
  const selectedVariantsList = useMemo(
    () =>
      barcodes
        .map((b) => ({ barcode: b, quantity: selectedItemsMap[b.id]?.quantity || 0 }))
        .filter((item) => item.quantity > 0),
    [barcodes, selectedItemsMap],
  );

  const isOutOfStock = (activeBarcode?.stock_qty ?? 0) <= 0;
  const isStockLimitReached =
    !!activeBarcode?.stock_qty && activeQuantity >= activeBarcode.stock_qty;

  // Handle color click: switch to variant with this color and current size if possible
  const handleColorSelect = (color: string) => {
    const currentSize = activeBarcode?.size;
    const match =
      barcodes.find((b) => b.color === color && b.size === currentSize) ||
      barcodes.find((b) => b.color === color);
    if (match) setActiveBarcodeId(match.id);
  };

  // Handle size click: switch to variant with current color and this size if possible
  const handleSizeSelect = (size: string) => {
    const currentColor = activeBarcode?.color;
    const match =
      barcodes.find((b) => b.size === size && b.color === currentColor) ||
      barcodes.find((b) => b.size === size);
    if (match) setActiveBarcodeId(match.id);
  };

  // Is there stock for this size in the active color?
  const isSizeOutOfStock = (size: string) => {
    const barcodeForSize = barcodes.find(
      (b) =>
        b.size === size &&
        (activeBarcode?.color ? b.color === activeBarcode.color : true),
    );
    return (barcodeForSize?.stock_qty ?? 0) <= 0;
  };

  return {
    uniqueColors,
    uniqueSizes,
    activeBarcode,
    activeQuantity,
    totalProductQuantity,
    selectedVariantsList,
    isOutOfStock,
    isStockLimitReached,
    handleColorSelect,
    handleSizeSelect,
    isSizeOutOfStock,
  };
};

export default useOfferVariant;
