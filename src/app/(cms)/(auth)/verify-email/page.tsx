import type { Metadata } from "next";
import Link from "next/link";
import { CircleAlert, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Verify email" };

export default async function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  const { status } = await searchParams;
  const ok = status === "success";

  return (
    <Card>
      <CardHeader className="items-center text-center">
        {ok ? (
          <CircleCheck className="mb-2 size-10 text-primary" />
        ) : (
          <CircleAlert className="mb-2 size-10 text-destructive" />
        )}
        <CardTitle>{ok ? "Email verified" : "Link expired"}</CardTitle>
        <CardDescription>
          {ok
            ? "Thanks! Your email address is confirmed."
            : "This verification link has expired or was already used. Log in and send a new one from the banner at the top."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button className="w-full" nativeButton={false} render={<Link href="/admin" />}>
          Go to dashboard
        </Button>
      </CardContent>
    </Card>
  );
}
