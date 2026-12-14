import { getBrowserStoreConfig } from "@/themes/shared/store-config-client";
import { Cookies } from "@glossyglow/utils/cookies";

/** An item of the GA4 "items" array (item_id, item_name, item_category, price, quantity) */
export interface DataLayerItem {
  item_id?: number | string;
  item_name?: string;
  item_category?: string;
  price?: number | string;
  quantity?: number | string;
  [key: string]: unknown;
}

export interface FbEventOptions {
  eventId?: string | number;
  items?: DataLayerItem[];
  currency?: string;
  value?: number;
  userData?: {
    phone?: string | null;
    name?: string | null;
    email?: string | null;
  };
}

/**
 * Normalizes a BD phone number (e.g. "01765472894", "+8801765472894",
 * "1765472894") into Facebook's expected `ph` format: "8801765472894".
 * Returns undefined for anything that isn't a valid BD mobile number,
 * so an invalid `ph` is never sent to Meta.
 */
export const normalizeBdPhone = (phone: string | number | null | undefined) => {
  if (!phone) return undefined;
  let digits = `${phone}`.replace(/\D/g, "");
  if (digits.startsWith("880")) digits = digits.slice(2); // 8801XXXXXXXXX -> 01XXXXXXXXX
  else if (digits.startsWith("1")) digits = `0${digits}`; // 1XXXXXXXXX -> 01XXXXXXXXX
  return /^01[3-9]\d{8}$/.test(digits) ? `88${digits}` : undefined;
};

/** Splits a single "name" field into first/last for Facebook's fn/ln fields */
export const splitName = (fullName: string | null = "") => {
  const parts = `${fullName}`.trim().split(/\s+/);
  return {
    first_name: parts[0] || "",
    last_name: parts.slice(1).join(" ") || "",
  };
};

/**
 * Builds content_ids / content_name / content_category / contents / num_items
 * from the same "items" array already used for GA4 (item_id, item_name,
 * item_category, price, quantity keys).
 */
export const buildFbContentData = (items: DataLayerItem[] = []) => {
  const safeItems = Array.isArray(items) ? items : [];
  return {
    content_ids: safeItems.map((item) => `${item.item_id}`),
    content_name: safeItems
      .map((item) => item.item_name)
      .filter(Boolean)
      .join(", "),
    content_category: [
      ...new Set(safeItems.map((item) => item.item_category).filter(Boolean)),
    ].join(", "),
    content_type: "product",
    contents: safeItems.map((item) => ({
      id: `${item.item_id}`,
      item_price: parseFloat(item.price as string) || 0,
      quantity: item.quantity ? parseFloat(item.quantity as string) : 1,
    })),
    num_items: safeItems.reduce(
      (acc, item) => acc + (item.quantity ? Number(item.quantity) : 1),
      0,
    ),
  };
};

/**
 * Pushes a Facebook-Conversions-API-shaped event to GTM's dataLayer.
 * GA4 এর push কে touch করে না, এটা সম্পূর্ণ আলাদা event হিসেবে যায়।
 *
 * @param {string} eventName  e.g. "fb_page_view" | "fb_view_content" | ...
 * @param {object} options
 *   - eventId: string (dedupe/idempotency key, reuse same id as GA4 push if available)
 *   - items: array (optional, skipped for PageView)
 *   - currency, value
 *   - userData: { phone, name, email } (optional, only for Purchase)
 */
export const pushFbEvent = (eventName: string, options: FbEventOptions = {}) => {
  if (
    typeof window === "undefined" ||
    !Array.isArray(window.dataLayer) ||
    getBrowserStoreConfig()?.settings.gtmFbEvents !== true
  )
    return;

  const { eventId, items, currency, value, userData } = options;

  const contentData = items ? buildFbContentData(items) : {};

  let user_data;
  if (userData) {
    const { first_name, last_name } = splitName(userData.name);
    const ph = normalizeBdPhone(userData.phone);
    user_data = {
      ...(ph ? { ph } : {}),
      ...(first_name ? { fn: first_name } : {}),
      ...(last_name ? { ln: last_name } : {}),
      country: "bd",
      ...(userData.email ? { em: userData.email } : {}),
    };
  }

  const payload = {
    event: eventName,
    event_id: eventId,
    event_time: Math.round(Date.now() / 1000),
    event_source_url: window.location.href,
    action_source: "website",
    fbp: Cookies.get("_fbp"),
    fbc: Cookies.get("_fbc"),
    ...contentData,
    ...(currency ? { currency } : {}),
    ...(value !== undefined ? { value } : {}),
    ...(user_data ? { user_data } : {}),
  };


  window.dataLayer.push({ facebook: null, ecommerce: null, customer: null }); // reset আগে — এই event নিজেই নিশ্চিত করছে clean slate
  window.dataLayer.push(payload);
};
