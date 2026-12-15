"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import { type FormState, formValues, zodFormError } from "@/lib/form-state";
import { hashPassword, verifyPassword } from "@/lib/password";
import { rateLimit, rateLimitMessage, resetRateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import {
  changeEmailSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  resetPasswordSchema,
} from "../schemas";
import {
  createSession,
  deleteCurrentSession,
  deleteUserSessions,
  requireUser,
} from "./session";
import { consumeAuthToken, sendPasswordResetEmail, sendVerificationEmail } from "./tokens";

const PASSWORD_FIELDS = ["password", "confirmPassword", "currentPassword"];

/** Only same-site paths, so `?next=` can't redirect to another site. */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const limit = rateLimit(`register:${await clientIp()}`, 5, 60 * 60);
  if (!limit.ok) return { error: rateLimitMessage(limit), values: formValues(formData, PASSWORD_FIELDS) };

  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, PASSWORD_FIELDS);
  const { name, email, password } = parsed.data;

  if (await db.orm.public.User.where({ email }).first()) {
    return {
      fieldErrors: { email: ["An account with this email already exists"] },
      values: formValues(formData, PASSWORD_FIELDS),
    };
  }

  const user = await db.orm.public.User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
  });
  await sendVerificationEmail(user);
  await createSession(user.id);
  redirect("/admin");
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, PASSWORD_FIELDS);
  const { email, password } = parsed.data;

  // Per email+IP, so one attacker can't lock a user out from everywhere.
  const key = `login:${email}:${await clientIp()}`;
  const limit = rateLimit(key, 5, 15 * 60);
  if (!limit.ok) return { error: rateLimitMessage(limit), values: formValues(formData, PASSWORD_FIELDS) };

  const user = await db.orm.public.User.where({ email }).first();
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Invalid email or password", values: formValues(formData, PASSWORD_FIELDS) };
  }

  resetRateLimit(key);
  await createSession(user.id);
  redirect(safeNext(formData.get("next")));
}

export async function logoutAction() {
  await deleteCurrentSession();
  redirect("/login");
}

/**
 * Sends a reset link when the email belongs to an account. The answer is the
 * same either way, so the form can't be used to find out who has an account.
 */
export async function forgotPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData);
  const { email } = parsed.data;

  const limit = rateLimit(`forgot:${await clientIp()}`, 5, 15 * 60);
  if (!limit.ok) return { error: rateLimitMessage(limit), values: formValues(formData) };

  const user = await db.orm.public.User.where({ email }).first();
  if (user) await sendPasswordResetEmail(user);

  return {
    success: `If an account exists for ${email}, we've sent a link to reset the password. Check your inbox.`,
  };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, PASSWORD_FIELDS);
  const { token, password } = parsed.data;

  const userId = await consumeAuthToken(token, "reset_password");
  if (!userId) {
    return { error: "This link has expired or was already used. Ask for a new one." };
  }

  await db.orm.public.User.where({ id: userId }).update({
    passwordHash: await hashPassword(password),
    // The link proved access to the inbox.
    emailVerifiedAt: new Date(),
  });
  await deleteUserSessions(userId);
  await createSession(userId);
  redirect("/admin");
}

export async function resendVerificationAction(): Promise<FormState> {
  const user = await requireUser();
  if (user.emailVerified) return { success: "Your email is already verified." };

  const limit = rateLimit(`verify:${user.id}`, 3, 15 * 60);
  if (!limit.ok) return { error: rateLimitMessage(limit) };

  const result = await sendVerificationEmail(user);
  return result.ok
    ? { success: `We sent a new link to ${user.email}.` }
    : { error: "The email could not be sent. Try again later." };
}

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData);

  await db.orm.public.User.where({ id: user.id }).update({ name: parsed.data.name });
  refresh();
  return { success: "Profile saved.", values: { name: parsed.data.name } };
}

export async function changeEmailAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = changeEmailSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, PASSWORD_FIELDS);
  const { email, currentPassword } = parsed.data;

  if (email === user.email) return { error: "That's already your email.", values: { email } };

  const row = await db.orm.public.User.where({ id: user.id }).first();
  if (!row || !(await verifyPassword(currentPassword, row.passwordHash))) {
    return { fieldErrors: { currentPassword: ["Wrong password"] }, values: { email } };
  }
  if (await db.orm.public.User.where({ email }).first()) {
    return { fieldErrors: { email: ["An account with this email already exists"] }, values: { email } };
  }

  await db.orm.public.User.where({ id: user.id }).update({ email, emailVerifiedAt: null });
  await sendVerificationEmail({ id: user.id, email, name: user.name });
  refresh();
  return { success: `Email changed. We sent a verification link to ${email}.` };
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, PASSWORD_FIELDS);
  const { currentPassword, password } = parsed.data;

  const row = await db.orm.public.User.where({ id: user.id }).first();
  if (!row || !(await verifyPassword(currentPassword, row.passwordHash))) {
    return { fieldErrors: { currentPassword: ["Wrong password"] } };
  }

  await db.orm.public.User.where({ id: user.id }).update({ passwordHash: await hashPassword(password) });
  // Other browsers must log in again with the new password.
  await deleteUserSessions(user.id, { keepCurrent: true });
  refresh();
  return { success: "Password changed. Other devices were signed out." };
}

export async function signOutOtherSessionsAction(): Promise<FormState> {
  const user = await requireUser();
  await deleteUserSessions(user.id, { keepCurrent: true });
  refresh();
  return { success: "Signed out of all other devices." };
}
