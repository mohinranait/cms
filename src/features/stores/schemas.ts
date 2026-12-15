import { z } from "zod";
import { isCountryCode, isCurrencyCode, isTimeZone } from "@/lib/regions";

/** Slugs that would clash with our own hostnames or routes. */
export const RESERVED_SLUGS = new Set([
  "admin", "api", "app", "cms", "www", "mail", "help", "support",
  "login", "register", "new", "static", "assets", "cdn", "dashboard",
  "store", "stores", "account", "media",
]);

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Turns a store name into a slug candidate ("My Fashion Store" → "my-fashion-store"). */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
}

export const storeSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "At least 3 characters")
  .max(40, "At most 40 characters")
  .regex(SLUG_PATTERN, "Use lowercase letters, numbers and single hyphens")
  .refine((s) => !RESERVED_SLUGS.has(s), "This name is reserved");

/** Store information the owner can edit any time. */
export const storeDetailsSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(80, "At most 80 characters"),
  description: z.string().trim().max(500, "At most 500 characters").default(""),
  contactEmail: z.union([z.literal(""), z.email("Enter a valid email").trim().toLowerCase()]).default(""),
  contactPhone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+0-9 ()-]*$/, "Use digits, spaces, +, - and brackets only")
    .default(""),
  country: z.string().refine(isCountryCode, "Choose a country"),
  currency: z.string().refine(isCurrencyCode, "Choose a currency"),
  timezone: z.string().refine(isTimeZone, "Choose a time zone"),
});

export const createStoreSchema = storeDetailsSchema.extend({
  /** Blank: generated from the name */
  slug: z.union([z.literal(""), storeSlugSchema]).default(""),
});

export const deleteStoreSchema = z.object({ confirm: z.string().trim() });

export const amsSettingsSchema = z.object({
  amsBaseUrl: z
    .url({ protocol: /^https?$/, error: "Enter a valid URL" })
    .trim()
    .refine(
      (u) => process.env.NODE_ENV !== "production" || u.startsWith("https://"),
      "Must use https",
    ),
  amsPublicKey: z.string().trim().min(1, "Enter the AMS public key").max(255),
  /** Blank keeps the saved key */
  amsPrivateKey: z.string().trim().max(255).optional(),
});
