import Link from "next/link";
import { Plus, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { StoreSummary } from "../types";

export function StoreList({ stores }: { stores: StoreSummary[] }) {
  if (stores.length === 0) {
    return (
      <Card className="items-center py-12 text-center">
        <Store className="size-10 text-muted-foreground" />
        <CardHeader className="w-full">
          <CardTitle>Create your first store</CardTitle>
          <CardDescription>
            Connect it to AMS, pick a design and publish it on your domain.
          </CardDescription>
        </CardHeader>
        <Button nativeButton={false} render={<Link href="/admin/new" />}>
          <Plus />
          Create store
        </Button>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stores.map((store) => (
        <Link key={store.id} href={`/admin/${store.slug}`} className="group">
          <Card className="h-full transition-colors group-hover:border-foreground/20">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                <span className="truncate">{store.name}</span>
                {store.status === "suspended" && <Badge variant="destructive">Suspended</Badge>}
              </CardTitle>
              <CardDescription className="truncate">{store.slug}</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      ))}
    </div>
  );
}
