import { useEffect } from "react";
import * as pixel from "@basic/lib/fpixel";
import { sendGTMEvent } from "@next/third-parties/google";
import { getGTMFormattedSaleProducts } from "@basic/lib/gtm-data-formatter";
import SHA256 from "crypto-js/sha256";
import type { OrderSummary, SiteSettings } from "@basic/types";

const FB_PREFIX = "fb_purchase_";
const GTM_PREFIX = "gtm_purchase_";
const MAX_KEYS = 20;

/* ---------------- helpers ---------------- */

function cleanup(prefix: string) {
  const keys = Object.keys(localStorage)
    .filter((k) => k.startsWith(prefix))
    .sort();

  if (keys.length <= MAX_KEYS) return;

  const removeCount = keys.length - MAX_KEYS;
  for (let i = 0; i < removeCount; i++) {
    localStorage.removeItem(keys[i]);
  }
}

function hasFired(prefix: string, orderId: number) {
  return localStorage.getItem(`${prefix}${orderId}`) === "1";
}

function markFired(prefix: string, orderId: number) {
  localStorage.setItem(`${prefix}${orderId}`, "1");
  cleanup(prefix);
}

/* ---------------- hook ---------------- */

interface PurchaseTrackingArgs {
  order: Partial<OrderSummary>;
  settings: SiteSettings | null;
  isFbPixelInitialized: boolean;
}

export default function usePurchaseTracking({
  order,
  settings,
  isFbPixelInitialized,
}: PurchaseTrackingArgs) {
  /* -------- Facebook Pixel -------- */
  useEffect(() => {
    if (!isFbPixelInitialized || !order?.id) return;

    if (hasFired(FB_PREFIX, order.id)) return;

    pixel.event(
      "Purchase",
      pixel.getPurchasedItemsPixelData(order.ordered_items, order.sub_total),
      {
        eventID: order.id,
        fn: order?.customer?.name
          ? SHA256(order.customer.name).toString()
          : undefined,
        ph: order?.customer?.mobile
          ? SHA256(order.customer.mobile).toString()
          : undefined,
      },
    );

    markFired(FB_PREFIX, order.id);
    console.log("FB Purchase fired:", order.id);
  }, [order, isFbPixelInitialized]);

  /* -------- Google Tag Manager -------- */
  useEffect(() => {
    if (!settings?.gtm_id || !order?.id) return;

    if (hasFired(GTM_PREFIX, order.id)) return;

    const items = getGTMFormattedSaleProducts(order.ordered_items);

    sendGTMEvent({
      event: "purchase",
      event_id: order.id, // GA4 dedup
      ecommerce: {
        transaction_id: order.invoice_no,
        currency: "BDT",
        value: order.total_amount,
        tax: 0,
        shipping: order?.shipping?.delivery_charge || 0,
        items,
      },
    });

    markFired(GTM_PREFIX, order.id);
    console.log("GTM Purchase fired:", order.id);
  }, [order, settings]);
}
