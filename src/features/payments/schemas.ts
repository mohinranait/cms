import { z } from "zod";

export const BKASH_SANDBOX_URL = "https://tokenized.sandbox.bka.sh/v1.2.0-beta/tokenized/checkout";
export const BKASH_LIVE_URL = "https://tokenized.pay.bka.sh/v1.2.0-beta/tokenized/checkout";

const optional = z.string().trim().max(255).optional().default("");

/** Empty store id turns SSLCommerz off. Blank password keeps the saved one. */
export const sslczSchema = z.object({
  sslczStoreId: optional,
  sslczStorePassword: optional,
  sslczLive: z.enum(["on"]).optional(),
});

/** Empty app key turns bKash off. Blank secrets keep the saved ones. */
export const bkashSchema = z.object({
  bkashBaseUrl: z.url({ protocol: /^https$/, error: "Enter the bKash API URL" }).or(z.literal("")),
  bkashAppKey: optional,
  bkashAppSecret: optional,
  bkashUsername: optional,
  bkashPassword: optional,
});
