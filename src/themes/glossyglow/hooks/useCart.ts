"use client";
import type { Barcode, Product } from "@glossyglow/types/product.type";
import type { CartItem, CartProduct, ComboSelection } from "@glossyglow/types/cart.type";
import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import {
  addToCart,
  addToSelected,
  removeFromCart,
  removeFromSelected,
  openCartAfterAdd,
} from "@glossyglow/store/slices/cartSlice";
import { useRouter } from "@/themes/shared/navigation";
import * as pixel from "@glossyglow/lib/fpixel";
import { useAddToTrackingMutation } from "@glossyglow/store/api/serverSideTrackingAPI";
import { generateUniqueId } from "@glossyglow/utils/get-unique";
import { Cookies } from "@glossyglow/utils/cookies";
import { sendGTMEvent } from "@next/third-parties/google";
import { pushFbEvent } from "@glossyglow/lib/fb-datalayer";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";

/**
 * Variant used for a product the API sends without a usable barcode (combos and
 * products without variants), built from the product prices.
 * A combo without barcodes gets a string id; the order payload then sends barcode_id null.
 */
const getFallbackBarcode = (product: Product, id: number | string): Barcode =>
  ({
  id,
  barcode: product.sku || product.slug || String(product.id),
  selling_price: product.old_price || product.new_price || 0,
  discount_selling_price: product.new_price || product.old_price || 0,
  stock_qty: product.stock_qty > 0 ? product.stock_qty : 999999,
  size: "",
  color: "",
  }) as unknown as Barcode;

/**
 * The `useCart` function is a custom hook in JavaScript that provides methods for adding products to
 * the cart and handling the checkout process.
 * @returns The useCart function returns an object with two properties: handleAddToCart and
 * handleAddAndCheckout.
 */
const useCart = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [AddToConversionAPI] = useAddToTrackingMutation();
  const { selectedProduct } = useAppSelector((state) => state.cart);
  const { settings } = useAppSelector((state) => state.common);
  const promotions = usePromotionFlags();

  const handleMetaPixelAddToCart = (product: Product) => {
    const eventID = generateUniqueId();

    // //Pixel Add to cart event
    pixel.event("AddToCart", pixel.getProductPixelData(product), {
      eventID: eventID,
    });
    //For conversion API
    if (pixel.isServerTrackingEnabled(settings)) {
      AddToConversionAPI({
        event_id: eventID,
        event_name: "AddToCart",
        product_ids: [product.id],
        fbp: Cookies.get("_fbp"), // Get Facebook Pixel cookie,
        fbc: Cookies.get("_fbc"), // Get Facebook Click ID cookie
      });
    }
  };
  const handleGTMAddToCart = (product: Product) => {
    const eventID = generateUniqueId();
    const items = [
      {
        item_id: product.id,
        item_name: product.product_name,
        image: product.image,
        price: product.new_price,
        item_brand: product?.brand?.brand_name || "no-brand",
        item_category: product?.category?.category_name,
        item_category2: product?.sub_category?.category_name,
        item_category3: product?.child_category?.category_name,
        quantity: 1,
      },
    ];

    const payload = {
      event: "add_to_cart",
      event_id: eventID,
      ecommerce: {
        currency: "BDT", // Change to your store's currency
        value: product.new_price, // Total value of the added item(s)
        fbp: Cookies.get("_fbp"), // Get Facebook Pixel cookie,
        fbc: Cookies.get("_fbc"), // Get Facebook Click ID cookie
        items,
      },
    };
    // console.log(payload, " GTM Add to cart event"); // console success

    //Google Tag Manager
    if (settings?.gtm_id) {
      sendGTMEvent({ facebook: null, ecommerce: null }); // GA4 — আগের মতই, unchanged
      sendGTMEvent(payload); // GA4 — আগের মতই, unchanged
      pushFbEvent("AddToCart", {
        eventId: eventID, // GA4 আর FB event একই event_id শেয়ার করছে
        items,
        currency: "BDT",
        value: product.new_price,
      });
    }
  };
  /**
   * The function `handleAddToCart` adds a product to the cart, taking into account the selected variant
   * and checking for stock availability.
   * @param product - The product object contains information about the product, such as its name, price,
   * and barcodes.
   * @param selectedVariant - The selectedVariant parameter is an object that represents the specific
   * variant of a product that the user has selected. It contains information such as the size, color,
   * and stock quantity of the variant.
   * @returns The function `handleAddToCart` returns a boolean value. It returns `true` if the product is
   * successfully added to the cart, and `false` otherwise.
   */
  const handleAddToCart = (
    product: CartProduct | null | undefined,
    selectedVariant?: Barcode | null,
    willNotOpenCart?: boolean,
    comboSelections: ComboSelection[] = [],
  ) => {
    if (!product) return false;

    // 1. Combo Product handling
    if (promotions.comboProduct && product.combo_products?.length) {
      dispatch(removeFromSelected());

      // If combo items require variant selection and none provided yet (e.g. from cards), redirect to details
      const requiresComboVariant = product.combo_products.some(
        (item) => (item.available_barcodes?.length ?? 0) > 0,
      );
      if (requiresComboVariant && comboSelections.length === 0) {
        router.push(`/products/${product.slug}`);
        return false;
      }

      const comboBarCode =
        product.barcodes?.[0] ||
        getFallbackBarcode(product, `combo_${product.id}`);

      if (
        (product.barcodes?.length ?? 0) > 0 &&
        product.barcodes[0]?.stock_qty <= 0 &&
        settings?.allow_stock_out_product_add_to_cart === 0
      ) {
        toast.error("Oops! no stock available");
        return false;
      }

      handleMetaPixelAddToCart(product); //Pixel Add to cart event
      handleGTMAddToCart(product); //GTM Add to cart event

      dispatch(
        addToCart({
          product: product,
          selectedBarCode: comboBarCode,
          settings: settings,
          comboSelections: comboSelections,
        }),
      );
      !willNotOpenCart && dispatch(openCartAfterAdd());
      return true;
    }

    // 2. Single barcode product or product without variants (barcodes empty or 1 dummy barcode)
    const isSingleBarcode =
      product.barcodes?.length === 1 &&
      product.barcodes[0].size === "" &&
      product.barcodes[0].color === "";
    const hasNoBarcodes = !product.barcodes || product.barcodes.length === 0;

    if (isSingleBarcode || hasNoBarcodes) {
      const defaultBarCode =
        product.barcodes?.[0] || getFallbackBarcode(product, product.id);

      if (
        defaultBarCode?.stock_qty <= 0 &&
        settings?.allow_stock_out_product_add_to_cart === 0
      ) {
        toast.error("Oops! no stock available");
        return false;
      }

      handleMetaPixelAddToCart(product); //Pixel Add to cart event
      handleGTMAddToCart(product); //GTM Add to cart event

      dispatch(
        addToCart({
          product: product,
          selectedBarCode: defaultBarCode,
          settings: settings,
        }),
      );
      !willNotOpenCart && dispatch(openCartAfterAdd());
      return true;
    }

    // 3. Multi-variant product: user must select a variant
    if (!selectedVariant) {
      dispatch(addToSelected(product));
      selectedProduct && toast.error("You must select one variant at least");
      return false;
    }

    if (
      selectedVariant?.stock_qty <= 0 &&
      settings?.allow_stock_out_product_add_to_cart === 0
    ) {
      toast.error("Oops! no stock available");
      return false;
    }

    handleMetaPixelAddToCart(product); //Pixel Add to cart event
    handleGTMAddToCart(product); //GTM Add to cart event

    dispatch(
      addToCart({
        product: product,
        selectedBarCode: selectedVariant,
        settings: settings,
      }),
    );

    return true;
  };

  /**
   * The function `handleAddAndCheckout` adds a product to the cart, closes the drawer if specified, and
   * navigates to the checkout page.
   * @param product - The product object that you want to add to the cart and checkout.
   * @param selectedVariant - The selectedVariant parameter is the variant of the product that the user
   * has chosen to add to the cart. It could be an object containing information about the variant, such
   * as its ID, price, and other attributes.
   * @param isDrawerClose - A boolean value indicating whether the drawer should be closed after adding
   * the product to the cart.
   */
  const handleAddAndCheckout = (
    product: CartProduct | null | undefined,
    selectedVariant?: Barcode | null,
    isDrawerClose?: boolean,
    comboSelections: ComboSelection[] = [],
  ) => {
    const isSuccess = handleAddToCart(
      product,
      selectedVariant,
      true,
      comboSelections,
    );
    if (isSuccess) {
      isDrawerClose && dispatch(removeFromSelected());
      router.push("/checkout");
    }
  };

  const handleSizeChange = (cartItem: CartItem, selectedVariant: Barcode) => {
    dispatch(removeFromCart(cartItem.barcodeId));
    dispatch(
      addToCart({
        product: cartItem,
        selectedBarCode: selectedVariant,
        settings: settings,
        comboSelections: cartItem.comboSelections,
      }),
    );
  };

  return {
    handleAddToCart,
    handleAddAndCheckout,
    handleSizeChange,
  };
};

export default useCart;
