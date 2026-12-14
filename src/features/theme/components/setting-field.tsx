"use client";

import { createContext, use, useRef, useState } from "react";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { FieldDef, FieldValue, ReferenceOptions } from "../types";

/** Options for reference fields, provided by the theme editor. */
export const ReferenceOptionsContext = createContext<ReferenceOptions>({});

interface SettingFieldProps {
  field: FieldDef;
  value: FieldValue | undefined;
  onChange: (value: FieldValue) => void;
  idPrefix: string;
  /** Uploads an image and resolves to its URL (image fields) */
  onUpload?: (file: File) => Promise<string>;
}

/** One theme/section setting as a form control. */
export function SettingField({ field, value, onChange, idPrefix, onUpload }: SettingFieldProps) {
  const references = use(ReferenceOptionsContext);
  const id = `${idPrefix}-${field.key}`;
  const help = field.help && <p className="text-xs text-muted-foreground">{field.help}</p>;

  if (field.type === "boolean") {
    return (
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <Label htmlFor={id} className="leading-snug">
            {field.label}
          </Label>
          {help}
        </div>
        <Switch
          id={id}
          checked={value === true}
          onCheckedChange={(checked: boolean) => onChange(checked)}
        />
      </div>
    );
  }

  let control: React.ReactNode;
  switch (field.type) {
    case "textarea":
      control = (
        <Textarea
          id={id}
          placeholder={"placeholder" in field ? field.placeholder : undefined}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case "number":
      control = (
        <Input
          id={id}
          type="number"
          min={field.min}
          max={field.max}
          value={Number(value ?? field.default)}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      );
      break;
    case "select":
      control = (
        <select
          id={id}
          value={String(value ?? field.default)}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case "reference": {
      const options = references[field.resource] ?? [];
      control = (
        <>
          <select
            id={id}
            value={String(value ?? "")}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">— Choose —</option>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {options.length === 0 && (
            <p className="text-xs text-muted-foreground">
              {field.resource === "slider"
                ? "No sliders yet. Create one under Sliders in the admin menu."
                : "No categories found in AMS."}
            </p>
          )}
        </>
      );
      break;
    }
    case "image":
      control = (
        <ImageControl id={id} value={String(value ?? "")} onChange={onChange} onUpload={onUpload} />
      );
      break;
    case "color": {
      const v = String(value ?? "");
      control = (
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label={`${field.label} picker`}
            value={v || "#000000"}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 w-10 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
          />
          <Input
            id={id}
            value={v}
            placeholder="Default"
            onChange={(e) => onChange(e.target.value.trim())}
            className="font-mono"
          />
          {v && (
            <button
              type="button"
              className="shrink-0 text-xs text-muted-foreground underline"
              onClick={() => onChange("")}
            >
              Reset
            </button>
          )}
        </div>
      );
      break;
    }
    default:
      control = (
        <Input
          id={id}
          type={field.type === "url" ? "url" : "text"}
          placeholder={"placeholder" in field ? field.placeholder : undefined}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{field.label}</Label>
      {control}
      {help}
    </div>
  );
}

export function ImageControl({
  id,
  value,
  onChange,
  onUpload,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onUpload?: (file: File) => Promise<string>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    if (!onUpload) return;
    setUploading(true);
    setError("");
    try {
      onChange(await onUpload(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg border bg-muted/40">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImageIcon className="size-6 text-muted-foreground" />
        )}
      </div>
      <div className="flex gap-2">
        {onUpload && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) upload(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? <Loader2 className="animate-spin" /> : <Upload />}
              {value ? "Replace" : "Upload"}
            </Button>
          </>
        )}
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            <X />
            Remove
          </Button>
        )}
      </div>
      <Input
        id={id}
        value={value}
        placeholder="or paste an image URL"
        onChange={(e) => onChange(e.target.value.trim())}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
