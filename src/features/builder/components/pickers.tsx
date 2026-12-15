"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ROW_LAYOUTS } from "@/builder/nodes";
import { WIDGET_CATEGORIES, widgetsForPage, type WidgetCategory } from "@/builder/widgets/defs";
import type { PageKind } from "@/builder/types";

/** Choose a widget to add to a column. */
export function WidgetPicker({ open, onOpenChange, pageKind, onPick }: { open: boolean; onOpenChange: (open: boolean) => void; pageKind: PageKind | "header" | "footer"; onPick: (type: string) => void }) {
  const [q, setQ] = useState("");
  const widgets = useMemo(() => widgetsForPage(pageKind).filter((w) => !w.locked), [pageKind]);
  const filtered = widgets.filter((w) => !q || `${w.name} ${w.description}`.toLowerCase().includes(q.toLowerCase()));
  const groups = (Object.keys(WIDGET_CATEGORIES) as WidgetCategory[])
    .map((c) => ({ c, items: filtered.filter((w) => w.category === c) }))
    .filter((g) => g.items.length);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85svh] overflow-hidden sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add a widget</DialogTitle>
          <DialogDescription>Pick what to place in this column. You can change everything in the settings panel.</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search widgets" className="pl-8" />
        </div>
        <div className="-mx-1 max-h-[55svh] space-y-5 overflow-y-auto px-1 pb-1">
          {groups.map(({ c, items }) => (
            <section key={c} className="space-y-2">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{WIDGET_CATEGORIES[c]}</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {items.map((w) => (
                  <button
                    key={w.type}
                    type="button"
                    onClick={() => {
                      onPick(w.type);
                      setQ("");
                    }}
                    className="flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors hover:border-primary hover:bg-primary/5"
                  >
                    <w.icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{w.name}</span>
                      <span className="block text-xs leading-snug text-muted-foreground">{w.description}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ))}
          {groups.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No widget matches “{q}”.</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Mini preview of a 12-column layout. */
function LayoutPreview({ layout }: { layout: number[] }) {
  return (
    <span className="grid h-6 w-full grid-cols-12 gap-0.5">
      {layout.map((span, i) => (
        <span key={i} className="rounded-sm bg-current opacity-40" style={{ gridColumn: `span ${span} / span ${span}` }} />
      ))}
    </span>
  );
}

/** Choose how many columns a new section or row has. */
export function LayoutPicker({ open, onOpenChange, title, onPick }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; onPick: (layout: number[]) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Choose the columns. Widths are out of 12; you can change them per device later.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ROW_LAYOUTS.map((layout) => (
            <button
              key={layout.join("-")}
              type="button"
              onClick={() => onPick(layout)}
              className={cn("flex flex-col gap-2 rounded-lg border p-3 text-muted-foreground transition-colors hover:border-primary hover:text-primary")}
            >
              <LayoutPreview layout={layout} />
              <span className="text-xs font-medium">{layout.length === 1 ? "1 column" : `${layout.length} columns · ${layout.join("/")}`}</span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
