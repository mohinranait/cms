import "server-only";
import { z } from "zod";

/**
 * Server-side environment, validated once at startup.
 * Only infrastructure secrets live here. Per-tenant settings (AMS keys,
 * payment credentials, tracking IDs) are stored in the database.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.url(),
  /** base64 of 32 random bytes, used by lib/crypto.ts */
  ENCRYPTION_KEY: z
    .string()
    .refine((v) => Buffer.from(v, "base64").length === 32, {
      message: "Must be 32 bytes encoded as base64",
    }),
  AMS_DEFAULT_BASE_URL: z
    .url()
    .default("https://software.akaarserver.xyz/api/v5"),
  /** CMS host; stores get <slug>.<ROOT_DOMAIN> (see features/storefront/hosts.ts) */
  ROOT_DOMAIN: z.string().default("localhost:3000"),
  /** Host that custom domains CNAME to, shown in DNS instructions */
  STORE_CNAME_TARGET: z.string().optional(),
  /** Server IPv4 for apex (root) domains' A record, shown in DNS instructions */
  STORE_IP: z.string().optional(),
  /**
   * SMTP server for account emails (verification, password reset), e.g.
   * "smtps://user:pass@smtp.example.com:465". When unset, emails are printed
   * to the server log instead of being sent.
   */
  SMTP_URL: z.url().optional(),
  /** Sender of account emails */
  EMAIL_FROM: z.string().default("Akaar CMS <no-reply@akaar.local>"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "Invalid environment variables:",
    z.flattenError(parsed.error).fieldErrors,
  );
  throw new Error("Invalid environment variables. See .env.example.");
}

export const env = parsed.data;
