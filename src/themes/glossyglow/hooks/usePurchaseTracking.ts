import type { OrderSummary } from "@glossyglow/types/order.type";
import type { Settings } from "@glossyglow/types/settings.type";
import { useEffect } from "react";
import * as pixel from "@glossyglow/lib/fpixel";
import { sendGTMEvent } from "@next/third-parties/google";
import { getGTMFormattedSaleProducts } from "@glossyglow/lib/gtm-data-formatter";
import SHA256 from "crypto-js/sha256";
import { pushFbEvent, normalizeBdPhone, splitName } from "@glossyglow/lib/fb-datalayer";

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

interface UsePurchaseTrackingOptions {
  order: Partial<OrderSummary>;
  settings: Settings | null;
  isFbPixelInitialized: boolean;
}

export default function usePurchaseTracking({
  order,
  settings,
  isFbPixelInitialized,
}: UsePurchaseTrackingOptions) {
  /* -------- Facebook Pixel -------- */
  useEffect(() => {
    if (!isFbPixelInitialized || !order?.id) return;

    if (hasFired(FB_PREFIX, order.id)) return;

    const { first_name, last_name } = splitName(order?.customer?.name);
    const cleanPhone = normalizeBdPhone(order?.customer?.mobile);
    const cleanEmail = order?.customer?.email
      ? order.customer.email.toLowerCase().trim()
      : undefined;

    pixel.event(
      "Purchase",
      pixel.getPurchasedItemsPixelData(order.ordered_items, order.sub_total),
      {
        eventID: order.id,
        fn: first_name
          ? SHA256(first_name.toLowerCase().trim()).toString()
          : undefined,
        ln: last_name
          ? SHA256(last_name.toLowerCase().trim()).toString()
          : undefined,
        ph: cleanPhone
          ? SHA256(cleanPhone).toString()
          : undefined,
        em: cleanEmail
          ? SHA256(cleanEmail).toString()
          : undefined,
        ct: SHA256("bd").toString(),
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
      customer: order?.customer, // Customer details
    });

    pushFbEvent("Purchase", {
      eventId: order.id,
      items,
      currency: "BDT",
      value: order.total_amount,
      userData: {
        name: order?.customer?.name,
        phone: order?.customer?.mobile,
        email: order?.customer?.email,
      },
    });

    markFired(GTM_PREFIX, order.id);
    console.log("GTM Purchase fired:", order.id);
  }, [order, settings]);
}
