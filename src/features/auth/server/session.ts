import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { and } from "@prisma/orm-postgres/orm-client";
import { db, getDb } from "@/prisma/db";
import { randomToken, sha256 } from "@/lib/crypto";
import { SESSION_COOKIE, SESSION_TTL_DAYS } from "../constants";

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
}

/** Creates a session for the user and sets the session cookie. */
export async function createSession(userId: string) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await db.orm.public.Session.create({ id: sha256(token), userId, expiresAt });

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** Deletes the current session (if any) and clears the cookie. */
export async function deleteCurrentSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.orm.public.Session.where({ id: sha256(token) }).delete();
  }
  store.delete(SESSION_COOKIE);
}

/**
 * The signed-in user, or null. Deduplicated per request.
 * Reads cookies, so callers must render behind a <Suspense> boundary.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const reader = await getDb();
  const session = await reader.orm.public.Session.where({ id: sha256(token) }).first();
  if (!session || session.expiresAt.getTime() < Date.now()) return null;

  const user = await reader.orm.public.User.where({ id: session.userId }).first();
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, emailVerified: !!user.emailVerifiedAt };
});

/** The signed-in user; redirects to /login when signed out. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/**
 * Signs the user out everywhere, optionally keeping the current browser
 * signed in (after a password change).
 */
export async function deleteUserSessions(userId: string, { keepCurrent = false } = {}) {
  const token = keepCurrent ? (await cookies()).get(SESSION_COOKIE)?.value : undefined;
  const keepId = token ? sha256(token) : null;
  await db.orm.public.Session.where((s) =>
    keepId ? and(s.userId.eq(userId), s.id.neq(keepId)) : s.userId.eq(userId),
  ).deleteAll();
}

/** Number of signed-in browsers of the user, including this one. */
export async function countUserSessions(userId: string): Promise<number> {
  const reader = await getDb();
  const sessions = await reader.orm.public.Session.where({ userId }).all();
  const now = Date.now();
  return sessions.filter((s) => s.expiresAt.getTime() > now).length;
}
