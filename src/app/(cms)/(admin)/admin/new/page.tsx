import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminTopbar } from "@/components/layout/admin-topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { regionOptions } from "@/lib/regions";
import { CreateStoreForm } from "@/features/stores/components/create-store-form";
import { rootDomain } from "@/features/storefront/hosts";

export const metadata: Metadata = { title: "Create store" };

export default function NewStorePage() {
  return (
    <>
      <AdminTopbar />
      <main className="mx-auto w-full max-w-2xl space-y-4 p-4 md:p-6">
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/admin" />}>
          <ArrowLeft />
          All stores
        </Button>
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Create a store</CardTitle>
            <CardDescription>
              Name your store and set its region. You&apos;ll connect AMS, choose a theme and add your domain
              next.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateStoreForm regions={regionOptions()} rootDomain={rootDomain()} />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
