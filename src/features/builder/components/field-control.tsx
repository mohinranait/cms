"use client";

import { createContext, use, useRef, useState } from "react";
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, ArrowDown, ArrowUp, ImageIcon, Link2, Loader2, Monitor, Plus, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";
import { FONTS, fieldValue, isFieldShown, ownValue, setFieldValue, type FieldDef, type Option, type ReferenceResource } from "@/builder/fields";
import type { Device, Json, Settings, Spacing } from "@/builder/types";

export type References = Partial<Record<ReferenceResource, Option[]>> & { links?: Option[] };

/** Data the field controls need from the editor. */
export const FieldEnv = createContext<{ references: References; upload: (file: File) => Promise<string>; device: Device }>({
  references: {},
  upload: async () => "",
  device: "desktop",
});

const DEVICE_LABEL: Record<Device, string> = { desktop: "Desktop", laptop: "Laptop", tablet: "Tablet", mobile: "Mobile" };

/** One setting as a form control. Responsive fields edit the value of the current device. */
export function FieldControl({ field, settings, onChange, idPrefix }: { field: FieldDef; settings: Settings; onChange: (next: Settings) => void; idPrefix: string }) {
  const { device } = use(FieldEnv);
  const id = `${idPrefix}-${field.key}`;
  const own = ownValue(settings, field, device);
  const value = fieldValue(settings, field, device);
  const inherited = field.responsive && device !== "desktop" && own === undefined;
  const set = (v: Json) => onChange(setFieldValue(settings, field, device, v));

  const label = (
    <div className="flex items-center justify-between gap-2">
      <Label htmlFor={id} className="text-xs font-medium">
        {field.label}
      </Label>
      {field.responsive && (
        <span className={cn("inline-flex items-center gap-1 text-[10px]", inherited ? "text-muted-foreground" : "text-primary")} title={inherited ? "Inherited from a larger device" : `Set for ${DEVICE_LABEL[device]}`}>
          <Monitor className="size-3" />
          {DEVICE_LABEL[device]}
          {!inherited && device !== "desktop" && (
            <button type="button" className="ml-0.5 rounded hover:bg-muted" aria-label="Reset to inherited value" onClick={() => onChange(setFieldValue(settings, field, device, null))}>
              <X className="size-3" />
            </button>
          )}
        </span>
      )}
    </div>
  );
  const help = field.help && <p className="text-[11px] leading-snug text-muted-foreground">{field.help}</p>;

  if (field.type === "toggle") {
    return (
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          {label}
          {help}
        </div>
        <Switch id={id} checked={value === true} onCheckedChange={(c: boolean) => set(c)} />
      </div>
    );
  }

  let control: React.ReactNode = null;
  switch (field.type) {
    case "text":
      control = field.multiline ? (
        <Textarea id={id} rows={4} value={typeof value === "string" ? value : ""} placeholder={field.placeholder} maxLength={field.max} onChange={(e) => set(e.target.value)} />
      ) : (
        <Input id={id} value={typeof value === "string" ? value : ""} placeholder={field.placeholder} maxLength={field.max} onChange={(e) => set(e.target.value)} />
      );
      break;
    case "number":
      control = (
        <div className="flex items-center gap-2">
          {field.min !== undefined && field.max !== undefined && field.max - field.min <= 200 && (
            <input
              type="range"
              className="h-1.5 flex-1 accent-primary"
              min={field.min}
              max={field.max}
              step={field.step ?? 1}
              value={typeof value === "number" ? value : field.min}
              onChange={(e) => set(Number(e.target.value))}
              aria-label={field.label}
            />
          )}
          <div className="relative w-24 shrink-0">
            <Input
              id={id}
              type="number"
              inputMode="decimal"
              min={field.min}
              max={field.max}
              step={field.step ?? 1}
              value={typeof value === "number" ? value : ""}
              placeholder="—"
              onChange={(e) => set(e.target.value === "" ? null : Number(e.target.value))}
              className={cn(field.unit && "pr-7")}
            />
            {field.unit && <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[11px] text-muted-foreground">{field.unit}</span>}
          </div>
        </div>
      );
      break;
    case "select":
      control = (
        <NativeSelect id={id} className="w-full" value={typeof value === "string" ? value : ""} onChange={(e) => set(e.target.value)}>
          {field.options.map((o) => (
            <NativeSelectOption key={o.value} value={o.value}>
              {o.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      );
      break;
    case "align":
      control = <AlignControl id={id} options={field.options} value={typeof value === "string" ? value : ""} onChange={set} />;
      break;
    case "color":
      control = <ColorControl id={id} value={typeof value === "string" ? value : ""} onChange={set} />;
      break;
    case "image":
      control = <ImageControl id={id} value={typeof value === "string" ? value : ""} onChange={set} />;
      break;
    case "link":
      control = <LinkControl id={id} value={typeof value === "string" ? value : ""} onChange={set} />;
      break;
    case "font":
      control = (
        <NativeSelect id={id} className="w-full" value={typeof value === "string" ? value : ""} onChange={(e) => set(e.target.value)}>
          <NativeSelectOption value="">Theme default</NativeSelectOption>
          {FONTS.map((f) => (
            <NativeSelectOption key={f} value={f}>
              {f}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      );
      break;
    case "reference":
      control = <ReferenceControl id={id} resource={field.resource} placeholder={field.placeholder} value={typeof value === "string" ? value : ""} onChange={set} />;
      break;
    case "spacing":
      control = <SpacingControl id={id} value={value && typeof value === "object" && !Array.isArray(value) ? (value as Spacing) : null} onChange={(v) => set(v as unknown as Json)} />;
      break;
    case "repeater":
      control = <RepeaterControl field={field} items={Array.isArray(value) ? (value as Settings[]) : []} onChange={(items) => set(items)} idPrefix={id} />;
      break;
  }

  return (
    <div className="space-y-1.5">
      {label}
      {control}
      {help}
    </div>
  );
}

/** Fields of a node grouped under headings, hiding fields whose condition fails. */
export function FieldList({ fields, settings, onChange, idPrefix }: { fields: FieldDef[]; settings: Settings; onChange: (next: Settings) => void; idPrefix: string }) {
  const visible = fields.filter((f) => isFieldShown(f, fields, settings));
  const groups: { name: string; fields: FieldDef[] }[] = [];
  for (const f of visible) {
    const name = f.group ?? "";
    const g = groups.find((x) => x.name === name);
    if (g) g.fields.push(f);
    else groups.push({ name, fields: [f] });
  }
  if (!visible.length) return <p className="px-1 py-6 text-center text-xs text-muted-foreground">Nothing to set here.</p>;
  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <section key={g.name || "_"} className="space-y-3.5">
          {g.name && <h4 className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{g.name}</h4>}
          {g.fields.map((f) => (
            <FieldControl key={f.key} field={f} settings={settings} onChange={onChange} idPrefix={idPrefix} />
          ))}
        </section>
      ))}
    </div>
  );
}

// ---- Controls -------------------------------------------------------------------------

const ALIGN_ICONS: Record<string, React.ComponentType<{ className?: string }>> = { left: AlignLeft, center: AlignCenter, right: AlignRight, justify: AlignJustify };

function AlignControl({ id, options, value, onChange }: { id: string; options: Option[]; value: string; onChange: (v: string) => void }) {
  return (
    <div id={id} role="radiogroup" className="inline-flex rounded-md border p-0.5">
      {options.map((o) => {
        const Icon = ALIGN_ICONS[o.value] ?? AlignLeft;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            title={o.label}
            onClick={() => onChange(value === o.value ? "" : o.value)}
            className={cn("rounded p-1.5 text-muted-foreground hover:text-foreground", value === o.value && "bg-primary text-primary-foreground hover:text-primary-foreground")}
          >
            <Icon className="size-4" />
          </button>
        );
      })}
    </div>
  );
}

function ColorControl({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const hex = /^#[0-9a-f]{6}$/i.test(value) ? value : /^#[0-9a-f]{3}$/i.test(value) ? `#${value.slice(1).split("").map((c) => c + c).join("")}` : "#ffffff";
  return (
    <div className="flex items-center gap-2">
      <label className="relative size-8 shrink-0 cursor-pointer overflow-hidden rounded-md border" style={{ background: value || "repeating-conic-gradient(#e5e7eb 0 25%, #fff 0 50%) 50% / 10px 10px" }}>
        <input type="color" className="absolute inset-0 cursor-pointer opacity-0" value={hex} onChange={(e) => onChange(e.target.value)} aria-label="Pick a color" />
      </label>
      <Input id={id} value={value} placeholder="Default" onChange={(e) => onChange(e.target.value.trim())} className="font-mono text-xs" />
      {value && (
        <Button type="button" size="icon-sm" variant="ghost" aria-label="Clear color" onClick={() => onChange("")}>
          <X />
        </Button>
      )}
    </div>
  );
}

function ImageControl({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const { upload } = use(FieldEnv);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative overflow-hidden rounded-md border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- any host */}
          <img src={value} alt="" className="h-28 w-full object-contain" />
          <Button type="button" size="icon-sm" variant="secondary" className="absolute top-1 right-1" aria-label="Remove image" onClick={() => onChange("")}>
            <X />
          </Button>
        </div>
      ) : (
        <div className="flex h-20 items-center justify-center rounded-md border border-dashed text-muted-foreground">
          <ImageIcon className="size-5" />
        </div>
      )}
      <div className="flex gap-2">
        <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? <Loader2 className="animate-spin" /> : <Upload />}
          Upload
        </Button>
        <Input id={id} value={value} placeholder="or paste an image URL" onChange={(e) => onChange(e.target.value.trim())} className="text-xs" />
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          setError("");
          try {
            onChange(await upload(file));
          } catch (err) {
            setError(err instanceof Error ? err.message : "Upload failed");
          } finally {
            setBusy(false);
          }
        }}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function LinkControl({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const { references } = use(FieldEnv);
  const listId = `${id}-links`;
  return (
    <div className="relative">
      <Link2 className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input id={id} list={listId} value={value} placeholder="/shop or https://…" onChange={(e) => onChange(e.target.value.trim())} className="pl-8" />
      <datalist id={listId}>
        {(references.links ?? []).map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </datalist>
    </div>
  );
}

function ReferenceControl({ id, resource, placeholder, value, onChange }: { id: string; resource: ReferenceResource; placeholder?: string; value: string; onChange: (v: string) => void }) {
  const { references } = use(FieldEnv);
  const options = references[resource] ?? [];
  const known = !value || options.some((o) => o.value === value);
  return (
    <NativeSelect id={id} className="w-full" value={value} onChange={(e) => onChange(e.target.value)}>
      <NativeSelectOption value="">{placeholder ?? "Choose…"}</NativeSelectOption>
      {!known && <NativeSelectOption value={value}>{value}</NativeSelectOption>}
      {options.map((o) => (
        <NativeSelectOption key={o.value} value={o.value}>
          {o.label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}

function SpacingControl({ id, value, onChange }: { id: string; value: Spacing | null; onChange: (v: Spacing | null) => void }) {
  const v: Spacing = value ?? { top: null, right: null, bottom: null, left: null };
  const [linked, setLinked] = useState(false);
  const setSide = (side: keyof Spacing, n: number | null) => {
    const next = linked ? { top: n, right: n, bottom: n, left: n } : { ...v, [side]: n };
    onChange(Object.values(next).every((x) => x === null) ? null : next);
  };
  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-4 gap-1.5">
        {(["top", "right", "bottom", "left"] as const).map((side) => (
          <div key={side} className="space-y-0.5">
            <Input
              id={side === "top" ? id : undefined}
              type="number"
              inputMode="numeric"
              value={v[side] ?? ""}
              placeholder="–"
              aria-label={side}
              onChange={(e) => setSide(side, e.target.value === "" ? null : Number(e.target.value))}
              className="h-8 px-1.5 text-center text-xs"
            />
            <span className="block text-center text-[10px] text-muted-foreground capitalize">{side}</span>
          </div>
        ))}
      </div>
      <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <input type="checkbox" checked={linked} onChange={(e) => setLinked(e.target.checked)} />
        Same value on all sides (px)
      </label>
    </div>
  );
}

function RepeaterControl({ field, items, onChange, idPrefix }: { field: Extract<FieldDef, { type: "repeater" }>; items: Settings[]; onChange: (items: Settings[]) => void; idPrefix: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const locked = (item: Settings) => field.key === "fields" && ["name", "phone", "address"].includes(String(item.key));
  const blank = () => Object.fromEntries(field.fields.map((f) => [f.key, f.default as Json])) as Settings;
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpen(open === i ? j : open);
  };
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="rounded-md border">
          <div className="flex items-center gap-1 px-2 py-1.5">
            <button type="button" className="min-w-0 flex-1 truncate text-left text-xs font-medium" onClick={() => setOpen(open === i ? null : i)}>
              {String(item[field.itemLabel] ?? "") || `Item ${i + 1}`}
              {locked(item) && <span className="ml-1 text-[10px] text-muted-foreground">(required)</span>}
            </button>
            <Button type="button" size="icon-xs" variant="ghost" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
              <ArrowUp />
            </Button>
            <Button type="button" size="icon-xs" variant="ghost" aria-label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
              <ArrowDown />
            </Button>
            <Button type="button" size="icon-xs" variant="ghost" aria-label="Remove" disabled={locked(item)} onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <Trash2 />
            </Button>
          </div>
          {open === i && (
            <div className="space-y-3 border-t p-2.5">
              {field.fields
                .filter((f) => !(locked(item) && (f.key === "required" || f.key === "enabled")))
                .map((f) => (
                  <FieldControl key={f.key} field={{ ...f, responsive: false }} settings={item} idPrefix={`${idPrefix}-${i}`} onChange={(next) => onChange(items.map((x, j) => (j === i ? { ...next, ...(item.key ? { key: item.key } : {}) } : x)))} />
                ))}
            </div>
          )}
        </div>
      ))}
      {(!field.max || items.length < field.max) && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="w-full"
          onClick={() => {
            onChange([...items, blank()]);
            setOpen(items.length);
          }}
        >
          <Plus />
          Add {field.label.toLowerCase().replace(/s$/, "")}
        </Button>
      )}
    </div>
  );
}
