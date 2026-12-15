import "server-only";
import { headers } from "next/headers";

/**
 * The client's IP address as seen by the reverse proxy in front of the app
 * (Caddy / Vercel set x-forwarded-for). Falls back to "unknown".
 */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || "unknown";
}
