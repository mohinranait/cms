import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { isAuthTokenValid } from "@/features/auth/server/tokens";

export const metadata: Metadata = { title: "Reset password" };

export default function ResetPasswordPage({ params }: PageProps<"/reset-password/[token]">) {
  return (
    <Suspense fallback={<Skeleton className="h-72 w-full" />}>
      <ResetPassword params={params} />
    </Suspense>
  );
}

async function ResetPassword({ params }: Pick<PageProps<"/reset-password/[token]">, "params">) {
  const { token } = await params;

  if (!(await isAuthTokenValid(token, "reset_password"))) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Link expired</CardTitle>
          <CardDescription>
            This password reset link has expired or was already used. Ask for a new one.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full" nativeButton={false} render={<Link href="/forgot-password" />}>
            Send a new link
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
        <CardDescription>You&apos;ll be signed out of all other devices.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResetPasswordForm token={token} />
      </CardContent>
    </Card>
  );
}
