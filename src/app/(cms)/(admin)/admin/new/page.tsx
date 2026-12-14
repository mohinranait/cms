import type { Metadata } from "next";
import { AdminTopbar } from "@/components/layout/admin-topbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateStoreForm } from "@/features/stores/components/create-store-form";

export const metadata: Metadata = { title: "Create store" };

export default function NewStorePage() {
  return (
    <>
      <AdminTopbar />
      <main className="mx-auto w-full max-w-lg p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Create store</CardTitle>
            <CardDescription>
              You can connect AMS and your domain after the store is created.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateStoreForm />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
