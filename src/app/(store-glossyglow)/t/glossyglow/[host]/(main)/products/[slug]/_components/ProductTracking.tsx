"use client";

import type { ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAppSelector } from "@glossyglow/store/hooks";
import { sendGTMEvent } from "@next/third-parties/google";
import * as pixel from "@glossyglow/lib/fpixel";
import { pushFbEvent } from "@glossyglow/lib/fb-datalayer";
import { generateUniqueId } from "@glossyglow/utils/get-unique";
import { useAddToTrackingMutation } from "@glossyglow/store/api/serverSideTrackingAPI";
import { Cookies } from "@glossyglow/utils/cookies";

export default function ProductTracking({
  product,
  settings,
}: {
  product: ProductDetails;
  settings: Settings;
}): null {
  const pathname = usePathname();
  const [AddToConversionAPI] = useAddToTrackingMutation();
  const { isFbPixelInitialized } = useAppSelector((state) => state.common);
  const flag = useRef(true);
  const flag2 = useRef(true);
  const gtmFlag = useRef(true);

  useEffect(() => {
    if (!product) return;
    const eventID = generateUniqueId();

    if (isFbPixelInitialized && flag.current) {
      pixel.event("ViewContent", pixel.getProductPixelData(product), {
        eventID: eventID,
      });
      flag.current = false;
    }

    // For conversion API
    if (pixel.isServerTrackingEnabled(settings) && flag2.current) {
      AddToConversionAPI({
        event_id: eventID,
        event_name: "ViewContent",
        product_ids: [product.id],
        url: window.location.origin + pathname,
        fbp: Cookies.get("_fbp"),
        fbc: Cookies.get("_fbc"),
      });
      flag2.current = false;
    }
  }, [product, pathname, isFbPixelInitialized, settings, AddToConversionAPI]);

  useEffect(() => {
    if (!product) return;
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
      event: "view_item",
      event_id: eventID,
      ecommerce: {
        currency: "BDT",
        value: product.new_price,
        url: window.location.origin + pathname,
        fbp: Cookies.get("_fbp"),
        fbc: Cookies.get("_fbc"),
        items,
      },
    };

    if (gtmFlag.current && settings?.gtm_id) {
      sendGTMEvent({ ecommerce: null, facebook: null });
      sendGTMEvent(payload);
      pushFbEvent("ViewContent", {
        eventId: eventID,
        items,
        currency: "BDT",
        value: product.new_price,
      });

      gtmFlag.current = false;
    }
  }, [product, pathname, settings]);

  return null;
}
