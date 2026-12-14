"use client";
import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@basic/store/hooks";
import {
  addToCart,
  addToSelected,
  removeFromCart,
  removeFromSelected,
  toggleCart,
} from "@basic/store/slices/cartSlice";
import { useRouter } from "@/themes/shared/navigation";
import * as pixel from "@basic/lib/fpixel";
import { useAddToTrackingMutation } from "@basic/store/api/serverSideTrackingAPI";
import { generateUniqueId } from "@basic/utils/get-unique";
import { Cookies } from "@basic/utils/cookies";
import { sendGTMEvent } from "@next/third-parties/google";
import type { CartItem, Product, ProductVariant } from "@basic/types";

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

  const handleMetaPixelAddToCart = (product: Product) => {
    const eventID = generateUniqueId();

    // //Pixel Add to cart event
    pixel.event("AddToCart", pixel.getProductPixelData(product), {
      eventID: eventID,
    });
    //For conversion API
    if (settings?.fb_pixel_id && settings?.fb_access_token) {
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
    const payload = {
      event: "add_to_cart",
      event_id: eventID,
      ecommerce: {
        currency: "BDT", // Change to your store's currency
        value: product.new_price, // Total value of the added item(s)
        fbp: Cookies.get("_fbp"), // Get Facebook Pixel cookie,
        fbc: Cookies.get("_fbc"), // Get Facebook Click ID cookie
        items: [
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
        ],
      },
    };
    // console.log(payload, " GTM Add to cart event"); // console success

    //Google Tag Manager
    if (settings?.gtm_id) {
      sendGTMEvent(payload);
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
    product: Product,
    selectedVariant?: ProductVariant | null,
    willNotOpenCart?: boolean,
  ): boolean => {
    // if (product.barcodes?.length === 1 && !selectedVariant) {

    if (
      product.barcodes?.length === 1 &&
      product.barcodes[0].size === "" &&
      product.barcodes[0].color === ""
    ) {
      // console.log(product.barcodes[0], " single barcode product");
      // if (product.barcodes[0]?.stock_qty <= 0) {
      if (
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
          selectedBarCode: product.barcodes[0],
          settings: settings,
        }),
      );
      !willNotOpenCart && dispatch(toggleCart());
      return true;
    }
    if (!selectedVariant) {
      dispatch(addToSelected(product));
      selectedProduct && toast.error("You must select one variant at least");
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
    product: Product,
    selectedVariant?: ProductVariant | null,
    isDrawerClose?: boolean,
  ) => {
    const isSuccess = handleAddToCart(product, selectedVariant,true);
    if (isSuccess) {
      isDrawerClose && dispatch(removeFromSelected());
      router.push("/checkout");
    }
  };

  const handleSizeChange = (cartItem: CartItem, selectedVariant: ProductVariant) => {
    dispatch(removeFromCart(cartItem.barcodeId));
    dispatch(
      addToCart({
        product: cartItem,
        selectedBarCode: selectedVariant,
        settings: settings,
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
