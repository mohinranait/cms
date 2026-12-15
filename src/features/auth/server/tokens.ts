import "server-only";
import { db } from "@/prisma/db";
import { randomToken, sha256 } from "@/lib/crypto";
import { adminUrl } from "@/features/storefront/hosts";
import { sendEmail } from "@/services/email/send";
import { resetPasswordMessage, verifyEmailMessage } from "@/services/email/templates";
import { RESET_PASSWORD_TTL_MINUTES, VERIFY_EMAIL_TTL_HOURS } from "../constants";

type Purpose = "verify_email" | "reset_password";

/**
 * Creates a one-time token for the user and returns it (only its hash is
 * stored). Older unused tokens of the same purpose are revoked.
 */
async function createAuthToken(userId: string, purpose: Purpose, ttlMs: number): Promise<string> {
  const token = randomToken();
  await db.orm.public.AuthToken.where({ userId, purpose }).deleteAll();
  await db.orm.public.AuthToken.create({
    id: sha256(token),
    userId,
    purpose,
    expiresAt: new Date(Date.now() + ttlMs),
  });
  return token;
}

/**
 * The user id a valid, unused token belongs to, marking the token used.
 * Returns null for unknown, expired or used tokens.
 */
export async function consumeAuthToken(token: string, purpose: Purpose): Promise<string | null> {
  const row = await db.orm.public.AuthToken.where({ id: sha256(token), purpose }).first();
  if (!row || row.usedAt || row.expiresAt.getTime() < Date.now()) return null;
  const updated = await db.orm.public.AuthToken.where({ id: row.id }).update({ usedAt: new Date() });
  return updated ? row.userId : null;
}

/** Checks a token without using it (to show the reset form only for valid links). */
export async function isAuthTokenValid(token: string, purpose: Purpose): Promise<boolean> {
  const row = await db.orm.public.AuthToken.where({ id: sha256(token), purpose }).first();
  return !!row && !row.usedAt && row.expiresAt.getTime() >= Date.now();
}

export async function sendVerificationEmail(user: { id: string; email: string; name: string }) {
  const token = await createAuthToken(user.id, "verify_email", VERIFY_EMAIL_TTL_HOURS * 3_600_000);
  return sendEmail(verifyEmailMessage(user.email, user.name, adminUrl(`/verify-email/${token}`)));
}

export async function sendPasswordResetEmail(user: { id: string; email: string; name: string }) {
  const token = await createAuthToken(user.id, "reset_password", RESET_PASSWORD_TTL_MINUTES * 60_000);
  return sendEmail(resetPasswordMessage(user.email, user.name, adminUrl(`/reset-password/${token}`)));
}
