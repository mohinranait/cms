"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { selectThemeAction } from "../server/actions";
import { selectBuilderThemeAction } from "@/features/builder/server/actions";

export interface GalleryTheme {
  key: string;
  name: string;
  description: string;
  swatch: [string, string];
  /** Shown under the description */
  note: string;
  /** Builder themes keep pages and content when switching */
  engine: "builder" | "legacy";
  /** Store URL showing this theme with the store's own data */
  previewUrl: string;
}

interface ThemeGalleryProps {
  slug: string;
  themes: GalleryTheme[];
  currentKey: string | null;
}

/** Theme cards with Preview and Use buttons. */
export function ThemeGallery({ slug, themes, currentKey }: ThemeGalleryProps) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [choosing, setChoosing] = useState<string | null>(null);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);

  function choose(key: string, engine: GalleryTheme["engine"]) {
    if (engine === "builder") {
      setChoosing(key);
      start(async () => {
        const res = await selectBuilderThemeAction(slug, key);
        if (!res.ok) {
          toast.error(res.error);
          return;
        }
        toast.success("Theme applied. Your pages and content are kept.");
        router.push(`/admin/${slug}/builder`);
      });
      return;
    }
    // Switching to a code theme replaces its customizations: ask once more.
    if (currentKey && confirmKey !== key) {
      setConfirmKey(key);
      return;
    }
    setChoosing(key);
    start(async () => {
      const res = await selectThemeAction(slug, key);
      if ("error" in res) {
        toast.error(res.error);
        return;
      }
      toast.success("Theme selected");
      router.push(`/admin/${slug}/editor`);
    });
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {themes.map((t) => {
        const isCurrent = t.key === currentKey;
        return (
          <Card key={t.key} className="overflow-hidden pt-0">
            <div
              className="flex h-36 items-end gap-2 p-4"
              style={{ background: `linear-gradient(135deg, ${t.swatch[0]}, ${t.swatch[1]}22)` }}
              aria-hidden
            >
              <div className="h-16 w-2/5 rounded-md bg-white/80 shadow-sm" />
              <div className="h-24 w-1/4 rounded-md shadow-sm" style={{ background: t.swatch[1] }} />
              <div className="h-12 w-1/4 rounded-md bg-white/60 shadow-sm" />
            </div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {t.name}
                {isCurrent && <Badge>Current</Badge>}
              </CardTitle>
              <CardDescription>{t.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">{t.note}</p>
              {confirmKey === t.key && (
                <p className="text-sm text-destructive">
                  Switching replaces your current theme&apos;s customizations. Click again to confirm.
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {!isCurrent && (
                  <Button disabled={pending} onClick={() => choose(t.key, t.engine)}>
                    {pending && choosing === t.key ? <Loader2 className="animate-spin" /> : <Check />}
                    {confirmKey === t.key ? "Confirm switch" : "Use this theme"}
                  </Button>
                )}
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<a href={t.previewUrl} target="_blank" rel="noreferrer" />}
                >
                  <ExternalLink />
                  Preview
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
