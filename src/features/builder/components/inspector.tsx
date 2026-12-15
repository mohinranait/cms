"use client";

import { useState } from "react";
import { ChevronRight, Copy, MousePointerClick, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { FieldTab } from "@/builder/fields";
import { ROW_LAYOUTS } from "@/builder/nodes";
import { duplicateNode, fieldsOf, findNode, removeNode, setRowLayout, updateNodeSettings } from "@/builder/document";
import { getWidget } from "@/builder/widgets/defs";
import type { PageDoc } from "@/builder/types";
import { FieldList } from "./field-control";

const TABS: { key: FieldTab; label: string }[] = [
  { key: "content", label: "Content" },
  { key: "style", label: "Style" },
  { key: "advanced", label: "Advanced" },
];

/** Settings of the selected section, row, column or widget. */
export function Inspector({ doc, selectedId, onSelect, onChange }: { doc: PageDoc; selectedId: string | null; onSelect: (id: string | null) => void; onChange: (doc: PageDoc, key?: string) => void }) {
  const [tab, setTab] = useState<FieldTab>("content");
  const located = selectedId ? findNode(doc, selectedId) : null;

  if (!located) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted-foreground">
        <MousePointerClick className="size-8" />
        <p>Click anything in the preview, or in the structure list, to change its settings.</p>
      </div>
    );
  }

  const { kind, node } = located;
  const widget = kind === "widget" ? getWidget(located.node.type) : undefined;
  const fields = fieldsOf(kind, kind === "widget" ? located.node.type : undefined);
  const tabFields = fields.filter((f) => f.tab === tab);
  const title = widget?.name ?? kind[0].toUpperCase() + kind.slice(1);

  const crumbs = [
    "section" in located ? { id: located.section.id, label: "Section" } : null,
    "row" in located ? { id: located.row.id, label: "Row" } : null,
    "column" in located ? { id: located.column.id, label: "Column" } : null,
  ].filter((c): c is { id: string; label: string } => c !== null);

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-2 border-b p-3">
        {crumbs.length > 0 && (
          <nav className="flex flex-wrap items-center gap-0.5 text-[11px] text-muted-foreground" aria-label="Parents">
            {crumbs.map((c) => (
              <span key={c.id} className="inline-flex items-center gap-0.5">
                <button type="button" className="hover:text-foreground hover:underline" onClick={() => onSelect(c.id)}>
                  {c.label}
                </button>
                <ChevronRight className="size-3" />
              </span>
            ))}
            <span className="text-foreground">{title}</span>
          </nav>
        )}
        <div className="flex items-center gap-2">
          {widget && <widget.icon className="size-4 text-primary" />}
          <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</h2>
          {!widget?.locked && (
            <>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Duplicate"
                title="Duplicate"
                onClick={() => {
                  const r = duplicateNode(doc, node.id);
                  onChange(r.doc);
                  if (r.newId) onSelect(r.newId);
                }}
              >
                <Copy />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Delete"
                title="Delete"
                className="hover:text-destructive"
                onClick={() => {
                  onChange(removeNode(doc, node.id));
                  onSelect(null);
                }}
              >
                <Trash2 />
              </Button>
            </>
          )}
        </div>
        {widget?.locked && <p className="text-[11px] text-muted-foreground">This is the main content of the page. Add your own sections above or below it.</p>}
        <div role="tablist" className="grid grid-cols-3 rounded-md bg-muted p-0.5">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn("rounded px-2 py-1 text-xs font-medium text-muted-foreground", tab === t.key && "bg-background text-foreground shadow-sm")}
            >
              {t.label}
              <span className="ml-1 text-[10px] opacity-60">{fields.filter((f) => f.tab === t.key).length || ""}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {kind === "row" && tab === "content" && (
          <section className="mb-5 space-y-2">
            <h4 className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Columns</h4>
            <div className="grid grid-cols-3 gap-1.5">
              {ROW_LAYOUTS.slice(0, 9).map((layout) => (
                <button
                  key={layout.join("-")}
                  type="button"
                  title={layout.join(" / ")}
                  onClick={() => onChange(setRowLayout(doc, node.id, layout))}
                  className="grid h-7 grid-cols-12 gap-0.5 rounded border p-1 text-muted-foreground hover:border-primary hover:text-primary"
                >
                  {layout.map((span, i) => (
                    <span key={i} className="rounded-sm bg-current opacity-40" style={{ gridColumn: `span ${span} / span ${span}` }} />
                  ))}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground">Widgets of removed columns move into the last column.</p>
          </section>
        )}
        <FieldList
          key={`${node.id}-${tab}`}
          fields={tabFields}
          settings={node.settings}
          idPrefix={node.id}
          onChange={(settings) => onChange(updateNodeSettings(doc, node.id, settings), node.id)}
        />
      </div>
    </div>
  );
}
