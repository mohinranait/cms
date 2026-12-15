import Link from "next/link";
import { CircleCheck, Circle, ExternalLink, Plus, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { StoreOverview } from "../types";

function Step({ done, label }: { done: boolean; label: string }) {
  return (
    <li className="flex items-center gap-1.5">
      {done ? (
        <CircleCheck className="size-3.5 text-emerald-600" />
      ) : (
        <Circle className="size-3.5 text-muted-foreground/60" />
      )}
      <span className={done ? "text-foreground" : "text-muted-foreground"}>{label}</span>
    </li>
  );
}

export function StoreList({ stores, storeUrls }: { stores: StoreOverview[]; storeUrls: Record<string, string> }) {
  if (stores.length === 0) {
    return (
      <Card className="items-center px-4 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
          <Store className="size-6 text-muted-foreground" />
        </span>
        <CardHeader className="w-full">
          <CardTitle>Create your first store</CardTitle>
          <CardDescription>Connect it to AMS, pick a design and publish it on your domain.</CardDescription>
        </CardHeader>
        <Button nativeButton={false} render={<Link href="/admin/new" />}>
          <Plus />
          Create store
        </Button>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stores.map((store) => (
        <Card key={store.id} className="h-full">
          <CardHeader>
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-base font-semibold text-primary-foreground">
                {store.name[0]?.toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <CardTitle className="truncate">
                  <Link href={`/admin/${store.slug}`} className="hover:underline">
                    {store.name}
                  </Link>
                </CardTitle>
                <CardDescription className="truncate">{store.customDomain ?? store.slug}</CardDescription>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {store.status === "suspended" && <Badge variant="destructive">Suspended</Badge>}
                {store.role === "staff" && <Badge variant="outline">Staff</Badge>}
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 space-y-3">
            {store.description && (
              <p className="line-clamp-2 text-sm text-muted-foreground">{store.description}</p>
            )}
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
              <Step done={store.amsConnected} label="AMS" />
              <Step done={!!store.themeKey} label="Theme" />
              <Step done={!!store.customDomain} label="Domain" />
            </ul>
          </CardContent>
          <CardFooter className="gap-2">
            <Button className="flex-1" nativeButton={false} render={<Link href={`/admin/${store.slug}`} />}>
              Manage
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={`Open ${store.name}`}
              nativeButton={false}
              render={<a href={storeUrls[store.id]} target="_blank" rel="noreferrer" />}
            >
              <ExternalLink />
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
