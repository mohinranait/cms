"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { createBlock } from "../document";
import type { BlockInstance, FieldValue, SectionSchema } from "../types";
import { SettingField } from "./setting-field";

interface BlocksEditorProps {
  def: SectionSchema;
  blocks: BlockInstance[];
  onChange: (blocks: BlockInstance[]) => void;
  onUpload?: (file: File) => Promise<string>;
}

/** Label of a block in the list: its title-like setting, else its type name. */
function blockLabel(block: BlockInstance, name: string, index: number) {
  const s = block.settings;
  const text = [s.title, s.heading, s.text].find((v) => typeof v === "string" && v.trim());
  return text ? String(text) : `${name} ${index + 1}`;
}

/** Repeatable items of a section (Shopify "blocks"), e.g. slides. */
export function BlocksEditor({ def, blocks, onChange, onUpload }: BlocksEditorProps) {
  const [open, setOpen] = useState<string | null>(blocks[0]?.id ?? null);
  const blockDefs = def.blocks ?? [];
  const full = def.maxBlocks !== undefined && blocks.length >= def.maxBlocks;

  function update(id: string, key: string, value: FieldValue) {
    onChange(blocks.map((b) => (b.id === id ? { ...b, settings: { ...b.settings, [key]: value } } : b)));
  }

  function move(index: number, delta: -1 | 1) {
    const j = index + delta;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[j]] = [next[j], next[index]];
    onChange(next);
  }

  function add(type: string) {
    const block = createBlock(def, type);
    if (!block) return;
    onChange([...blocks, block]);
    setOpen(block.id);
  }

  const addButton = (
    <Button type="button" variant="outline" size="sm" className="w-full" disabled={full}>
      <Plus />
      Add {blockDefs.length === 1 ? blockDefs[0].name.toLowerCase() : "block"}
    </Button>
  );

  return (
    <div className="space-y-2">
      <div className="text-xs font-medium text-muted-foreground">
        {blockDefs.length === 1 ? `${blockDefs[0].name}s` : "Blocks"}
        {def.maxBlocks ? ` (${blocks.length}/${def.maxBlocks})` : ""}
      </div>

      <ul className="space-y-1">
        {blocks.map((block, i) => {
          const blockDef = blockDefs.find((d) => d.type === block.type);
          if (!blockDef) return null;
          const isOpen = open === block.id;
          return (
            <li key={block.id} className="rounded-lg border">
              <div className="flex items-center gap-1 pr-1">
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-1.5 px-2 py-2 text-left text-sm"
                  onClick={() => setOpen(isOpen ? null : block.id)}
                  aria-expanded={isOpen}
                >
                  {isOpen ? <ChevronDown className="size-4 shrink-0" /> : <ChevronRight className="size-4 shrink-0" />}
                  <span className="truncate">{blockLabel(block, blockDef.name, i)}</span>
                </button>
                <Button type="button" variant="ghost" size="icon-xs" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Move down"
                  disabled={i === blocks.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Remove"
                  className="text-destructive"
                  onClick={() => onChange(blocks.filter((b) => b.id !== block.id))}
                >
                  <Trash2 />
                </Button>
              </div>
              <div className={cn("space-y-4 border-t p-3", !isOpen && "hidden")}>
                {blockDef.fields.map((f) => (
                  <SettingField
                    key={f.key}
                    idPrefix={block.id}
                    field={f}
                    value={block.settings[f.key]}
                    onChange={(v) => update(block.id, f.key, v)}
                    onUpload={onUpload}
                  />
                ))}
              </div>
            </li>
          );
        })}
      </ul>

      {blockDefs.length === 1 ? (
        <div onClick={() => !full && add(blockDefs[0].type)}>{addButton}</div>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger render={addButton} />
          <DropdownMenuContent>
            {blockDefs.map((b) => (
              <DropdownMenuItem key={b.type} onClick={() => add(b.type)}>
                {b.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
