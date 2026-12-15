import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Unknown admin URL, or a store that doesn't exist or that the user isn't a member of. */
export default function StoreNotFound() {
  return (
    <div className="mx-auto flex min-h-svh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted">
        <SearchX className="size-6 text-muted-foreground" />
      </span>
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">Store not found</h1>
        <p className="text-sm text-muted-foreground">
          This store doesn&apos;t exist, or you don&apos;t have access to it.
        </p>
      </div>
      <Button nativeButton={false} render={<Link href="/admin" />}>
        Back to your stores
      </Button>
    </div>
  );
}
