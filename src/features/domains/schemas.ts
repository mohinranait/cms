import { z } from "zod";

/** A hostname the owner types, normalized: "https://Shop.Example.com/" → "shop.example.com" */
export const hostnameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .transform((v) => v.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/\.$/, ""))
  .pipe(
    z
      .string()
      .min(4, "Enter a domain like shop.example.com")
      .max(253)
      .regex(
        /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/,
        "Enter a domain like shop.example.com",
      ),
  );

export const addDomainSchema = z.object({ hostname: hostnameSchema });

/** TXT record name that proves ownership of a domain. */
export function verificationRecordName(hostname: string) {
  return `_akaar-verify.${hostname}`;
}

/** True for a root domain such as example.com (vs. shop.example.com). */
export function isApexDomain(hostname: string) {
  const parts = hostname.split(".");
  // Good enough for instructions; two-part public suffixes (co.uk, com.bd)
  // count as apex when there are three labels.
  const twoPartSuffix = /\.(com|net|org|gov|edu|co|ac)\.[a-z]{2}$/.test(hostname);
  return parts.length === 2 || (twoPartSuffix && parts.length === 3);
}
