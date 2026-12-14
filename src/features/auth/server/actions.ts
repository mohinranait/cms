"use server";

import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import { type FormState, formValues, zodFormError } from "@/lib/form-state";
import { hashPassword, verifyPassword } from "@/lib/password";
import { loginSchema, registerSchema } from "../schemas";
import { createSession, deleteCurrentSession } from "./session";

export async function registerAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, ["password"]);

  const { name, email, password } = parsed.data;

  const existing = await db.orm.public.User.where({ email }).first();
  if (existing) {
    return {
      fieldErrors: { email: ["An account with this email already exists"] },
      values: formValues(formData, ["password"]),
    };
  }

  const user = await db.orm.public.User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
  });
  await createSession(user.id);
  redirect("/admin");
}

export async function loginAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFormError(parsed.error, formData, ["password"]);

  const { email, password } = parsed.data;
  const user = await db.orm.public.User.where({ email }).first();

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return {
      error: "Invalid email or password",
      values: formValues(formData, ["password"]),
    };
  }

  await createSession(user.id);
  redirect("/admin");
}

export async function logoutAction() {
  await deleteCurrentSession();
  redirect("/login");
}
