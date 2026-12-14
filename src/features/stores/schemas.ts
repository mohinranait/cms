import { z } from "zod";

/** Slugs that would clash with our own hostnames or routes. */
const RESERVED_SLUGS = new Set([
  "admin", "api", "app", "cms", "www", "mail", "help", "support",
  "login", "register", "new", "static", "assets", "cdn", "dashboard",
]);

export const storeSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "At least 3 characters")
  .max(40, "At most 40 characters")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens")
  .refine((s) => !RESERVED_SLUGS.has(s), "This name is reserved");

export const createStoreSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(80),
  slug: storeSlugSchema,
});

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
