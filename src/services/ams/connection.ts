import "server-only";
import { AmsError, amsFetch, type AmsCredentials } from "./client";

export type AmsConnectionResult =
  | { ok: true; businessName?: string }
  | { ok: false; error: string };

/**
 * Checks that the public key works by reading the business settings
 * (`GET info/basic`). There is no known endpoint yet to validate the
 * private key on its own.
 */
export async function testAmsConnection(
  creds: AmsCredentials,
): Promise<AmsConnectionResult> {
  try {
    const res = await amsFetch<{ data?: { name?: string } | null }>(creds, "info/basic");
    if (!res?.data) return { ok: false, error: "AMS did not return store information" };
    return { ok: true, businessName: res.data.name };
  } catch (err) {
    if (err instanceof AmsError) {
      const error =
        err.status === 401 || err.status === 403
          ? "AMS rejected the public key"
          : err.message;
      return { ok: false, error };
    }
    throw err;
  }
}
