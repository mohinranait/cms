import type { Barcode, Product } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

// Converts latin digits to Bangla digits, e.g. 1,285 -> ১,২৮৫
export const toBn = (value: unknown) =>
  String(value ?? "").replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

export const formatTk = (value: unknown) =>
  `৳${toBn(Number(value || 0).toLocaleString("en-US"))}`;

// Variants that the customer can pick between (size and/or color set)
export const getVariants = (product?: Partial<Product> | null) =>
  product?.barcodes?.filter((item) => item.size || item.color) || [];

export const variantLabel = (item?: Partial<Barcode> | null) =>
  [item?.color, item?.size].filter(Boolean).join(" · ");

const stripTags = (html: unknown) =>
  String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

// "<li>High-Shine Finish: Creates glossy lips.</li>" -> { title, text }
export const extractFeatures = (html?: string | null, limit = 6) => {
  if (!html) return [];
  return [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map((m) => stripTags(m[1]))
    .filter(Boolean)
    .slice(0, limit)
    .map((item) => {
      const colon = item.indexOf(":");
      return colon > 0 && colon < 45
        ? { title: item.slice(0, colon).trim(), text: item.slice(colon + 1).trim() }
        : { title: item, text: "" };
    });
};

// WhatsApp number from settings.whatsapp_link (e.g. https://wa.me/+8801...) or the hotline
export const whatsappNumber = (settings?: Partial<Settings> | null) => {
  const fromLink = String(settings?.whatsapp_link || "").replace(/\D/g, "");
  if (fromLink.length >= 10) return fromLink;
  const phone = String(settings?.phone?.[0] || "").replace(/\D/g, "");
  if (!phone) return "";
  return phone.startsWith("88") ? phone : `88${phone}`;
};

export const whatsappUrl = (number?: string | null, text?: string) =>
  number ? `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}` : "";

// Thumbnail for a variant: the photo tagged with its color, else the product image
export const variantThumb = (
  product?: Partial<Product> | null,
  item?: Partial<Barcode> | null,
) => {
  const photo =
    item?.color ? product?.photos?.find((p) => p.color_name && p.color_name === item.color) : undefined;
  return (
    photo?.thumbnail_image ||
    photo?.image ||
    product?.image ||
    product?.photos?.[0]?.thumbnail_image ||
    product?.photos?.[0]?.image
  );
};

// Lets the variant picker ask the hero slider to show a specific photo
export const SHOW_PHOTO_EVENT = "landing6:show-photo";
