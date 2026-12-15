"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, IndentDecrease, IndentIncrease, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { MAX_DEPTH, newMenuItemId, type MenuDetails, type MenuItem } from "../types";
import { deleteMenuAction, saveMenuAction } from "../server/actions";

type Flat = { item: MenuItem; depth: number };

/** Tree ⇄ flat list with depths (easier to move, indent and outdent). */
function flatten(items: MenuItem[], depth = 0): Flat[] {
  return items.flatMap((item) => [{ item: { ...item, children: [] }, depth }, ...flatten(item.children, depth + 1)]);
}

function unflatten(flat: Flat[]): MenuItem[] {
  const root: MenuItem[] = [];
  const stack: { depth: number; children: MenuItem[] }[] = [{ depth: -1, children: root }];
  for (const { item, depth } of flat) {
    while (stack.length > 1 && stack[stack.length - 1].depth >= depth) stack.pop();
    const node = { ...item, children: [] as MenuItem[] };
    stack[stack.length - 1].children.push(node);
    stack.push({ depth, children: node.children });
  }
  return root;
}

export function MenuEditor({ slug, menu, links }: { slug: string; menu: MenuDetails; links: { value: string; label: string }[] }) {
  const router = useRouter();
  const [name, setName] = useState(menu.name);
  const [rows, setRows] = useState<Flat[]>(() => flatten(menu.items));
  const [dirty, setDirty] = useState(false);
  const [pending, start] = useTransition();

  const update = (next: Flat[]) => {
    // A row can be at most one level deeper than the row above it.
    const fixed = next.map((r, i) => ({ ...r, depth: Math.max(0, Math.min(r.depth, i === 0 ? 0 : next[i - 1].depth + 1, MAX_DEPTH - 1)) }));
    setRows(fixed);
    setDirty(true);
  };
  const setItem = (i: number, patch: Partial<MenuItem>) => update(rows.map((r, j) => (j === i ? { ...r, item: { ...r.item, ...patch } } : r)));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    update(next);
  };

  const save = () =>
    start(async () => {
      const items = unflatten(rows.filter((r) => r.item.label.trim()));
      const r = await saveMenuAction(slug, menu.id, name, items);
      if (!r.ok) return void toast.error(r.error ?? "Couldn't save");
      setRows(flatten(r.items ?? []));
      setDirty(false);
      toast.success("Menu saved");
    });

  const remove = () => {
    if (!window.confirm(`Delete the menu “${menu.name}”? Menu widgets using it will show nothing.`)) return;
    start(async () => {
      const r = await deleteMenuAction(slug, menu.id);
      if (!r.ok) return void toast.error(r.error ?? "Couldn't delete");
      toast.success("Menu deleted");
      router.push(`/admin/${slug}/menus`);
    });
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="menu-name">Menu name</Label>
          <Input id="menu-name" value={name} onChange={(e) => (setName(e.target.value), setDirty(true))} />
        </div>
        <div className="space-y-1.5">
          <Label>Handle</Label>
          <p className="flex h-8 items-center font-mono text-sm text-muted-foreground">{menu.handle}</p>
        </div>
      </div>

      <datalist id="menu-links">
        {links.map((l) => (
          <option key={l.value} value={l.value}>
            {l.label}
          </option>
        ))}
      </datalist>

      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={r.item.id} className="rounded-lg border bg-card p-3" style={{ marginLeft: r.depth * 24 }}>
            <div className="grid gap-2 sm:grid-cols-[1fr_1.3fr_auto]">
              <Input aria-label="Label" placeholder="Label" value={r.item.label} onChange={(e) => setItem(i, { label: e.target.value })} />
              <Input aria-label="Link" placeholder="/shop or https://…" list="menu-links" value={r.item.url} onChange={(e) => setItem(i, { url: e.target.value.trim() })} />
              <div className="flex flex-wrap items-center justify-end gap-0.5">
                <label className="mr-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Switch checked={r.item.newTab} onCheckedChange={(c: boolean) => setItem(i, { newTab: c })} aria-label="Open in a new tab" />
                  New tab
                </label>
                <Button type="button" size="icon-sm" variant="ghost" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                  <ArrowUp />
                </Button>
                <Button type="button" size="icon-sm" variant="ghost" aria-label="Move down" onClick={() => move(i, 1)} disabled={i === rows.length - 1}>
                  <ArrowDown />
                </Button>
                <Button type="button" size="icon-sm" variant="ghost" aria-label="Move out of dropdown" onClick={() => update(rows.map((x, j) => (j === i ? { ...x, depth: x.depth - 1 } : x)))} disabled={r.depth === 0}>
                  <IndentDecrease />
                </Button>
                <Button type="button" size="icon-sm" variant="ghost" aria-label="Put in the dropdown of the item above" onClick={() => update(rows.map((x, j) => (j === i ? { ...x, depth: x.depth + 1 } : x)))} disabled={i === 0 || r.depth >= MAX_DEPTH - 1}>
                  <IndentIncrease />
                </Button>
                <Button type="button" size="icon-sm" variant="ghost" aria-label="Remove" className="hover:text-destructive" onClick={() => update(rows.filter((_, j) => j !== i))}>
                  <Trash2 />
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="text-sm text-muted-foreground">No links yet.</p>}

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => update([...rows, { item: { id: newMenuItemId(), label: "", url: "", newTab: false, children: [] }, depth: 0 }])}>
          <Plus />
          Add link
        </Button>
        <Button type="button" onClick={save} disabled={pending || !dirty}>
          {pending ? <Loader2 className="animate-spin" /> : <Save />}
          Save menu
        </Button>
        <Button type="button" variant="ghost" className="ml-auto text-destructive" onClick={remove} disabled={pending}>
          <Trash2 />
          Delete menu
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Indent a link (→) to show it in the dropdown of the link above. Changes go live as soon as you save.</p>
    </div>
  );
}
