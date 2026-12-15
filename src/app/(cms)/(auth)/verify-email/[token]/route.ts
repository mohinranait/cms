import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/prisma/db";
import { consumeAuthToken } from "@/features/auth/server/tokens";

/** Link from the verification email: marks the email verified. */
export async function GET(request: NextRequest, ctx: RouteContext<"/verify-email/[token]">) {
  const { token } = await ctx.params;
  const userId = await consumeAuthToken(token, "verify_email");
  if (userId) {
    await db.orm.public.User.where({ id: userId }).update({ emailVerifiedAt: new Date() });
  }
  const status = userId ? "success" : "invalid";
  return NextResponse.redirect(new URL(`/verify-email?status=${status}`, request.url));
}
