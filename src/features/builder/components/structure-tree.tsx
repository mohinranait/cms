"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, Columns3, Copy, GripVertical, LayoutPanelTop, Plus, Rows3, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fieldValue } from "@/builder/fields";
import { COLUMN_FIELDS } from "@/builder/nodes";
import { duplicateNode, moveNode, moveSectionTo, moveWidget, removeNode } from "@/builder/document";
import { getWidget } from "@/builder/widgets/defs";
import type { ColumnNode, PageDoc, RowNode, SectionNode, WidgetNode } from "@/builder/types";

type Props = {
  doc: PageDoc;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onChange: (doc: PageDoc) => void;
  onAddWidget: (columnId: string) => void;
  onAddSection: (index: number) => void;
  onAddRow: (sectionId: string) => void;
  onAddColumn: (rowId: string) => void;
};

const spanOf = (c: ColumnNode) => {
  const v = fieldValue(c.settings, COLUMN_FIELDS[0], "desktop");
  return typeof v === "number" ? v : 12;
};

function widgetLabel(w: WidgetNode) {
  const def = getWidget(w.type);
  const text = typeof w.settings.text === "string" ? w.settings.text : "";
  return { name: def?.name ?? w.type, detail: text.slice(0, 32), Icon: def?.icon, locked: !!def?.locked };
}

function Actions({ id, doc, onChange, onSelect, canDelete = true, canDuplicate = true }: { id: string; doc: PageDoc; onChange: (d: PageDoc) => void; onSelect: (id: string) => void; canDelete?: boolean; canDuplicate?: boolean }) {
  return (
    <span className="ml-auto hidden shrink-0 items-center group-hover/node:flex group-focus-within/node:flex group-data-[selected=true]/node:flex">
      <Button type="button" size="icon-xs" variant="ghost" aria-label="Move up" onClick={(e) => (e.stopPropagation(), onChange(moveNode(doc, id, -1)))}>
        <ArrowUp />
      </Button>
      <Button type="button" size="icon-xs" variant="ghost" aria-label="Move down" onClick={(e) => (e.stopPropagation(), onChange(moveNode(doc, id, 1)))}>
        <ArrowDown />
      </Button>
      {canDuplicate && (
        <Button
          type="button"
          size="icon-xs"
          variant="ghost"
          aria-label="Duplicate"
          onClick={(e) => {
            e.stopPropagation();
            const r = duplicateNode(doc, id);
            onChange(r.doc);
            if (r.newId) onSelect(r.newId);
          }}
        >
          <Copy />
        </Button>
      )}
      {canDelete && (
        <Button type="button" size="icon-xs" variant="ghost" aria-label="Delete" className="hover:text-destructive" onClick={(e) => (e.stopPropagation(), onChange(removeNode(doc, id)))}>
          <Trash2 />
        </Button>
      )}
    </span>
  );
}

function NodeRow({ depth, selected, onClick, children, draggable, onDragStart, onDragOver, onDrop, dropActive }: { depth: number; selected: boolean; onClick: () => void; children: React.ReactNode; draggable?: boolean; onDragStart?: (e: React.DragEvent) => void; onDragOver?: (e: React.DragEvent) => void; onDrop?: (e: React.DragEvent) => void; dropActive?: boolean }) {
  return (
    <div
      role="treeitem"
      aria-selected={selected}
      tabIndex={0}
      data-selected={selected}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onClick())}
      style={{ paddingLeft: 6 + depth * 12 }}
      className={cn(
        "group/node flex h-8 cursor-pointer items-center gap-1.5 rounded-md pr-1 text-[13px] outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
        selected && "bg-primary/10 text-primary hover:bg-primary/15",
        dropActive && "ring-2 ring-primary",
      )}
    >
      {children}
    </div>
  );
}

export function StructureTree({ doc, selectedId, onSelect, onChange, onAddWidget, onAddSection, onAddRow, onAddColumn }: Props) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [drag, setDrag] = useState<{ kind: "widget" | "section"; id: string } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const toggle = (id: string) => setCollapsed((c) => ({ ...c, [id]: !c[id] }));

  const dropWidget = (columnId: string, index: number) => {
    if (drag?.kind === "widget") onChange(moveWidget(doc, drag.id, columnId, index));
    setDrag(null);
    setOver(null);
  };

  const renderWidget = (w: WidgetNode, column: ColumnNode, index: number) => {
    const { name, detail, Icon, locked } = widgetLabel(w);
    return (
      <NodeRow
        key={w.id}
        depth={3}
        selected={selectedId === w.id}
        onClick={() => onSelect(w.id)}
        draggable={!locked}
        onDragStart={(e) => {
          e.stopPropagation();
          e.dataTransfer.effectAllowed = "move";
          setDrag({ kind: "widget", id: w.id });
        }}
        onDragOver={(e) => {
          if (drag?.kind !== "widget") return;
          e.preventDefault();
          setOver(w.id);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dropWidget(column.id, index);
        }}
        dropActive={over === w.id}
      >
        {!locked && <GripVertical className="size-3 shrink-0 cursor-grab text-muted-foreground" />}
        {Icon && <Icon className="size-3.5 shrink-0" />}
        <span className="truncate">{name}</span>
        {detail && <span className="truncate text-xs text-muted-foreground">· {detail}</span>}
        <Actions id={w.id} doc={doc} onChange={onChange} onSelect={onSelect} canDelete={!locked} canDuplicate={!locked} />
      </NodeRow>
    );
  };

  const renderColumn = (c: ColumnNode, row: RowNode, i: number) => (
    <div key={c.id}>
      <NodeRow
        depth={2}
        selected={selectedId === c.id}
        onClick={() => onSelect(c.id)}
        onDragOver={(e) => {
          if (drag?.kind !== "widget") return;
          e.preventDefault();
          setOver(c.id);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dropWidget(c.id, c.widgets.length);
        }}
        dropActive={over === c.id}
      >
        <button type="button" className="shrink-0" aria-label={collapsed[c.id] ? "Expand" : "Collapse"} onClick={(e) => (e.stopPropagation(), toggle(c.id))}>
          <ChevronRight className={cn("size-3.5 transition-transform", !collapsed[c.id] && "rotate-90")} />
        </button>
        <Columns3 className="size-3.5 shrink-0 text-violet-500" />
        <span className="truncate">
          Column {i + 1} <span className="text-xs text-muted-foreground">· {spanOf(c)}/12</span>
        </span>
        <Button type="button" size="icon-xs" variant="ghost" className="ml-auto shrink-0" aria-label="Add widget" title="Add widget" onClick={(e) => (e.stopPropagation(), onAddWidget(c.id))}>
          <Plus />
        </Button>
        <span className="hidden group-hover/node:contents group-data-[selected=true]/node:contents">
          <Actions id={c.id} doc={doc} onChange={onChange} onSelect={onSelect} canDelete={row.columns.length > 1} />
        </span>
      </NodeRow>
      {!collapsed[c.id] && (
        <div>
          {c.widgets.map((w, wi) => renderWidget(w, c, wi))}
          {c.widgets.length === 0 && (
            <button type="button" style={{ paddingLeft: 6 + 3 * 12 }} className="flex h-7 w-full items-center gap-1.5 text-xs text-muted-foreground hover:text-primary" onClick={() => onAddWidget(c.id)}>
              <Plus className="size-3" /> Add widget
            </button>
          )}
        </div>
      )}
    </div>
  );

  const renderRow = (r: RowNode, section: SectionNode, i: number) => (
    <div key={r.id}>
      <NodeRow depth={1} selected={selectedId === r.id} onClick={() => onSelect(r.id)}>
        <button type="button" className="shrink-0" aria-label={collapsed[r.id] ? "Expand" : "Collapse"} onClick={(e) => (e.stopPropagation(), toggle(r.id))}>
          <ChevronRight className={cn("size-3.5 transition-transform", !collapsed[r.id] && "rotate-90")} />
        </button>
        <Rows3 className="size-3.5 shrink-0 text-sky-500" />
        <span className="truncate">
          Row {i + 1} <span className="text-xs text-muted-foreground">· {r.columns.map(spanOf).join("/")}</span>
        </span>
        <Button type="button" size="icon-xs" variant="ghost" className="ml-auto shrink-0" aria-label="Add column" title="Add column" onClick={(e) => (e.stopPropagation(), onAddColumn(r.id))}>
          <Plus />
        </Button>
        <span className="hidden group-hover/node:contents group-data-[selected=true]/node:contents">
          <Actions id={r.id} doc={doc} onChange={onChange} onSelect={onSelect} canDelete={section.rows.length > 1} />
        </span>
      </NodeRow>
      {!collapsed[r.id] && r.columns.map((c, ci) => renderColumn(c, r, ci))}
    </div>
  );

  return (
    <div role="tree" aria-label="Page structure" className="space-y-0.5">
      {doc.sections.map((s, i) => (
        <div
          key={s.id}
          onDragOver={(e) => {
            if (drag?.kind !== "section") return;
            e.preventDefault();
            setOver(s.id);
          }}
          onDrop={(e) => {
            if (drag?.kind !== "section") return;
            e.preventDefault();
            onChange(moveSectionTo(doc, drag.id, i));
            setDrag(null);
            setOver(null);
          }}
          className={cn("rounded-md", over === s.id && drag?.kind === "section" && "ring-2 ring-primary")}
        >
          <NodeRow
            depth={0}
            selected={selectedId === s.id}
            onClick={() => onSelect(s.id)}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              setDrag({ kind: "section", id: s.id });
            }}
          >
            <button type="button" className="shrink-0" aria-label={collapsed[s.id] ? "Expand" : "Collapse"} onClick={(e) => (e.stopPropagation(), toggle(s.id))}>
              <ChevronRight className={cn("size-3.5 transition-transform", !collapsed[s.id] && "rotate-90")} />
            </button>
            <LayoutPanelTop className="size-3.5 shrink-0 text-amber-500" />
            <span className="truncate font-medium">Section {i + 1}</span>
            <Button type="button" size="icon-xs" variant="ghost" className="ml-auto shrink-0" aria-label="Add row" title="Add row" onClick={(e) => (e.stopPropagation(), onAddRow(s.id))}>
              <Plus />
            </Button>
            <span className="hidden group-hover/node:contents group-data-[selected=true]/node:contents">
              <Actions id={s.id} doc={doc} onChange={onChange} onSelect={onSelect} />
            </span>
          </NodeRow>
          {!collapsed[s.id] && s.rows.map((r, ri) => renderRow(r, s, ri))}
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" className="mt-2 w-full border-dashed" onClick={() => onAddSection(doc.sections.length)}>
        <Plus />
        Add section
      </Button>
    </div>
  );
}
