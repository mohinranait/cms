import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminTopbar } from "@/components/layout/admin-topbar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { countUserSessions, requireUser } from "@/features/auth/server/session";
import {
  ChangeEmailForm,
  ChangePasswordForm,
  ProfileForm,
  SignOutOthersForm,
} from "@/features/auth/components/account-forms";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <>
      <AdminTopbar />
      <main className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Account settings</h1>
          <p className="text-sm text-muted-foreground">Your profile, login details and devices.</p>
        </div>
        <Suspense fallback={<Skeleton className="h-[600px] w-full" />}>
          <Account />
        </Suspense>
      </main>
    </>
  );
}

async function Account() {
  const user = await requireUser();
  const sessions = await countUserSessions(user.id);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileForm name={user.name} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2">
            Email
            {user.emailVerified ? <Badge>Verified</Badge> : <Badge variant="secondary">Not verified</Badge>}
          </CardTitle>
          <CardDescription>Changing it sends a new verification link.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChangeEmailForm email={user.email} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Other devices are signed out when you change it.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Devices</CardTitle>
        </CardHeader>
        <CardContent>
          <SignOutOthersForm otherSessions={Math.max(0, sessions - 1)} />
        </CardContent>
      </Card>
    </>
  );
}
