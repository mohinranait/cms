"use client";

import type { Dispatch, MutableRefObject, ReactNode, SetStateAction } from "react";
import type { SwiperRef } from "swiper/react";
import type { Barcode, ComboProduct, ProductDetails } from "@glossyglow/types/product.type";
import type { CartProduct, ComboSelection } from "@glossyglow/types/cart.type";
import React, { createContext, useContext, useState, useRef } from "react";
import useCart from "@glossyglow/hooks/useCart";
import { getFirstVariantOfColor } from "@glossyglow/lib/product-variant";
import { toast } from "react-toastify";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";

export interface ProductInteractiveContextValue {
  selectedVariant: Barcode | null;
  setSelectedVariant: Dispatch<SetStateAction<Barcode | null>>;
  selectedColor: string;
  setSelectedColor: Dispatch<SetStateAction<string>>;
  showSizeChart: boolean;
  setShowSizeChart: Dispatch<SetStateAction<boolean>>;
  productViewSwiperRef: MutableRefObject<SwiperRef | null>;
  firstVariantOfColor: Barcode | null;
  newPrice: number;
  oldPrice: number;
  barcode: string | undefined;
  handleAddToCart: (
    product: CartProduct | null | undefined,
    selectedVariant?: Barcode | null,
    willNotOpenCart?: boolean,
    comboSelections?: ComboSelection[],
  ) => boolean;
  handleAddAndCheckout: (
    product: CartProduct | null | undefined,
    selectedVariant?: Barcode | null,
    willNotOpenCart?: boolean,
    comboSelections?: ComboSelection[],
  ) => boolean | void;
  comboItems: ComboProduct[];
  comboSelections: Record<number, ComboSelection>;
  setComboSelections: Dispatch<SetStateAction<Record<number, ComboSelection>>>;
  validateComboSelections: () => boolean;
  comboProductPrice: number;
}

const ProductInteractiveContext = createContext<ProductInteractiveContextValue | null>(null);

export const ProductInteractiveProvider = ({
  product,
  children,
}: {
  product: ProductDetails;
  children: ReactNode;
}) => {
  const { handleAddToCart, handleAddAndCheckout } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<Barcode | null>(null);
  const [selectedColor, setSelectedColor] = useState("");
  const [showSizeChart, setShowSizeChart] = useState(false);
  const productViewSwiperRef = useRef<SwiperRef | null>(null);
  const promotions = usePromotionFlags();
  // combo items are listed and picked only while combo products are on
  const comboItems = promotions.comboProduct
    ? product?.combo_products || []
    : [];
  // variant chosen for each combo item, by combo item id
  const [comboSelections, setComboSelections] = useState<Record<number, ComboSelection>>({});

  // Every combo item that has variants needs one picked before it goes to the cart
  const validateComboSelections = () => {
    for (const comboItem of comboItems) {
      if (comboItem?.available_barcodes?.length) {
        const selection = comboSelections[comboItem.id];
        if (!selection?.barcode_id) {
          toast.error(
            `Please select a variant for "${
              comboItem?.product?.product_name || "combo item"
            }"`,
          );
          return false;
        }
      }
    }
    return true;
  };

  // Price of the combo items bought one by one
  const comboProductPrice = comboItems.reduce(
    (acc, item) =>
      acc + (Number(item?.price) || 0) * (Number(item?.combo_qty) || 0),
    0,
  );

  // Get first variant of selected color to display prices
  const firstVariantOfColor = getFirstVariantOfColor(
    selectedColor,
    product?.barcodes,
  );

  const newPrice =
    selectedVariant?.discount_selling_price ||
    firstVariantOfColor?.discount_selling_price ||
    product?.new_price;

  const oldPrice =
    selectedVariant?.selling_price ||
    firstVariantOfColor?.selling_price ||
    product?.old_price;

  const barcode =
    product?.barcodes?.length === 1
      ? product.barcodes[0]?.barcode
      : selectedVariant?.barcode;

  const value = {
    selectedVariant,
    setSelectedVariant,
    selectedColor,
    setSelectedColor,
    showSizeChart,
    setShowSizeChart,
    productViewSwiperRef,
    firstVariantOfColor,
    newPrice,
    oldPrice,
    barcode,
    handleAddToCart,
    handleAddAndCheckout,
    comboItems,
    comboSelections,
    setComboSelections,
    validateComboSelections,
    comboProductPrice,
  };

  return (
    <ProductInteractiveContext.Provider value={value}>
      {children}
    </ProductInteractiveContext.Provider>
  );
};

export const useProductInteractive = (): Partial<ProductInteractiveContextValue> => {
  const context = useContext(ProductInteractiveContext);
  if (!context) {
    return {};
  }
  return context;
};

export default ProductInteractiveContext;
