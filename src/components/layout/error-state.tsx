"use client";

import Link from "next/link";
import { CircleAlert, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shown by admin error boundaries. */
export function ErrorState({ reset, digest }: { reset: () => void; digest?: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
        <CircleAlert className="size-6 text-destructive" />
      </span>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Something went wrong</h2>
        <p className="text-sm text-muted-foreground">
          The page couldn&apos;t be loaded. Try again; if it keeps happening, contact support
          {digest && (
            <>
              {" "}
              with code <span className="font-mono">{digest}</span>
            </>
          )}
          .
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={reset}>
          <RotateCcw />
          Try again
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/admin" />}>
          All stores
        </Button>
      </div>
    </div>
  );
}
