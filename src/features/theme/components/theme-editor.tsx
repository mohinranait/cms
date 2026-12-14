"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  ExternalLink,
  LayoutTemplate,
  Monitor,
  Paintbrush,
  Plus,
  Smartphone,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { createSection } from "../document";
import {
  discardThemeDraftAction,
  publishThemeAction,
  saveThemeDraftAction,
} from "../server/actions";
import type {
  BlockInstance,
  FieldValue,
  ReferenceOptions,
  SectionInstance,
  ThemeDocument,
  ThemeSchema,
} from "../types";
import { ReferenceOptionsContext, SettingField } from "./setting-field";
import { BlocksEditor } from "./blocks-editor";
import { uploadMediaAction } from "@/features/media/server/actions";

const THEME_SETTINGS = "__theme";

interface ThemeEditorProps {
  slug: string;
  storeName: string;
  schema: ThemeSchema;
  initialDraft: ThemeDocument;
  initialHasChanges: boolean;
  /** Store URL with a preview token, shows the draft */
  previewUrl: string;
  /** Public store URL */
  storeUrl: string;
  /** Options for reference fields (sliders, categories) */
  references: ReferenceOptions;
}

type SaveState = "saved" | "dirty" | "saving" | "error";

export function ThemeEditor({
  slug,
  storeName,
  schema,
  initialDraft,
  initialHasChanges,
  previewUrl,
  storeUrl,
  references,
}: ThemeEditorProps) {
  const [doc, setDoc] = useState(initialDraft);
  const [selected, setSelected] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [hasChanges, setHasChanges] = useState(initialHasChanges);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [previewVersion, setPreviewVersion] = useState(0);
  const [isPublishing, startPublish] = useTransition();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  // JSON of the last saved draft; autosave runs only when the doc differs.
  const lastSaved = useRef(JSON.stringify(initialDraft));

  const previewOrigin = new URL(previewUrl).origin;
  const sectionDefs = Object.fromEntries(schema.sections.map((s) => [s.type, s]));
  const selectedSection = doc.home.find((s) => s.id === selected) ?? null;

  // ---- Preview iframe messages ------------------------------------------
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== previewOrigin) return;
      const data = e.data as { type?: string; id?: string } | null;
      if (data?.type === "akaar:select" && data.id) setSelected(data.id);
      if (data?.type === "akaar:ready" && selectedRef.current) focusInPreview(selectedRef.current);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewOrigin]);

  function focusInPreview(id: string) {
    iframeRef.current?.contentWindow?.postMessage({ type: "akaar:focus", id }, previewOrigin);
  }

  function select(id: string) {
    setSelected(id);
    if (id !== THEME_SETTINGS) focusInPreview(id);
  }

  // ---- Autosave the draft -----------------------------------------------
  useEffect(() => {
    const json = JSON.stringify(doc);
    if (json === lastSaved.current) return;
    setSaveState("dirty");
    const timer = setTimeout(async () => {
      setSaveState("saving");
      try {
        const res = await saveThemeDraftAction(slug, doc);
        if (res.ok === false) throw new Error(res.error);
        lastSaved.current = json;
        setSaveState("saved");
        setHasChanges(true);
        setPreviewVersion((v) => v + 1);
      } catch {
        setSaveState("error");
        toast.error("Could not save the draft");
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [doc, slug]);

  // ---- Document edits ------------------------------------------------------
  function updateSections(fn: (sections: SectionInstance[]) => SectionInstance[]) {
    setDoc((d) => ({ ...d, home: fn(d.home) }));
  }

  async function uploadImage(file: File) {
    const fd = new FormData();
    fd.set("file", file);
    const res = await uploadMediaAction(slug, fd);
    if ("error" in res) throw new Error(res.error);
    return res.url;
  }

  function setSectionBlocks(id: string, blocks: BlockInstance[]) {
    updateSections((list) => list.map((s) => (s.id === id ? { ...s, blocks } : s)));
  }

  function setSectionSetting(id: string, key: string, value: FieldValue) {
    updateSections((list) =>
      list.map((s) => (s.id === id ? { ...s, settings: { ...s.settings, [key]: value } } : s)),
    );
  }

  function move(id: string, delta: -1 | 1) {
    updateSections((list) => {
      const i = list.findIndex((s) => s.id === id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function addSection(type: string) {
    const section = createSection(schema, type);
    if (!section) return;
    updateSections((list) => [...list, section]);
    setSelected(section.id);
  }

  function removeSection(id: string) {
    updateSections((list) => list.filter((s) => s.id !== id));
    if (selected === id) setSelected(null);
  }

  // ---- Publish / discard ---------------------------------------------------
  function publish() {
    startPublish(async () => {
      const res = await publishThemeAction(slug);
      if (res.ok) {
        setHasChanges(false);
        toast.success("Published. Your store is updated.");
      } else toast.error("Could not publish");
    });
  }

  function discard() {
    if (!confirm("Discard all unpublished changes?")) return;
    startPublish(async () => {
      const res = await discardThemeDraftAction(slug);
      if (res.ok) {
        lastSaved.current = JSON.stringify(res.document);
        setDoc(res.document);
        setHasChanges(false);
        setSaveState("saved");
        setPreviewVersion((v) => v + 1);
        toast.success("Changes discarded");
      }
    });
  }

  const addable = schema.sections.filter(
    (def) => !def.single || !doc.home.some((s) => s.type === def.type),
  );
  const busy = saveState === "saving" || saveState === "dirty";

  return (
    <div className="flex h-svh flex-col bg-muted/40">
      {/* Top bar */}
      <header className="flex h-12 shrink-0 items-center gap-2 border-b bg-background px-3">
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={`/admin/${slug}/theme`} />}>
          <ArrowLeft />
          Exit
        </Button>
        <div className="min-w-0 truncate text-sm font-medium">{storeName}</div>
        <Badge variant="secondary" className="hidden sm:inline-flex">
          {schema.name} theme
        </Badge>

        <div className="mx-auto flex items-center gap-1 rounded-lg border p-0.5">
          <Button
            variant={device === "desktop" ? "secondary" : "ghost"}
            size="icon-sm"
            aria-label="Desktop preview"
            onClick={() => setDevice("desktop")}
          >
            <Monitor />
          </Button>
          <Button
            variant={device === "mobile" ? "secondary" : "ghost"}
            size="icon-sm"
            aria-label="Mobile preview"
            onClick={() => setDevice("mobile")}
          >
            <Smartphone />
          </Button>
        </div>

        <span className="hidden text-xs text-muted-foreground md:inline">
          {saveState === "saving" || saveState === "dirty"
            ? "Saving…"
            : saveState === "error"
              ? "Not saved"
              : hasChanges
                ? "Draft saved"
                : "Published"}
        </span>
        <Button variant="ghost" size="sm" nativeButton={false} render={<a href={storeUrl} target="_blank" rel="noreferrer" />}>
          <ExternalLink />
          <span className="hidden sm:inline">View store</span>
        </Button>
        {hasChanges && (
          <Button variant="outline" size="sm" onClick={discard} disabled={isPublishing || busy}>
            Discard
          </Button>
        )}
        <Button size="sm" onClick={publish} disabled={!hasChanges || isPublishing || busy}>
          {isPublishing ? "Publishing…" : "Publish"}
        </Button>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Left: sections */}
        <aside className="flex w-72 shrink-0 flex-col border-r bg-background">
          <div className="flex-1 overflow-y-auto p-2">
            <button
              type="button"
              onClick={() => select(THEME_SETTINGS)}
              className={cn(
                "mb-2 flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-muted",
                selected === THEME_SETTINGS && "bg-muted font-medium",
              )}
            >
              <Paintbrush className="size-4" />
              Theme settings
            </button>

            <div className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">Home page</div>
            <ul className="space-y-0.5">
              {doc.home.map((s, i) => {
                const def = sectionDefs[s.type];
                return (
                  <li key={s.id}>
                    <div
                      className={cn(
                        "group flex items-center gap-1 rounded-md pr-1 hover:bg-muted",
                        selected === s.id && "bg-muted",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => select(s.id)}
                        className={cn(
                          "flex min-w-0 flex-1 items-center gap-2 px-2 py-2 text-left text-sm",
                          !s.enabled && "text-muted-foreground line-through",
                          selected === s.id && "font-medium",
                        )}
                      >
                        <LayoutTemplate className="size-4 shrink-0" />
                        <span className="truncate">{def?.name ?? s.type}</span>
                      </button>
                      <div className="flex opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                        <IconButton label="Move up" disabled={i === 0} onClick={() => move(s.id, -1)}>
                          <ArrowUp />
                        </IconButton>
                        <IconButton
                          label="Move down"
                          disabled={i === doc.home.length - 1}
                          onClick={() => move(s.id, 1)}
                        >
                          <ArrowDown />
                        </IconButton>
                        <IconButton
                          label={s.enabled ? "Hide" : "Show"}
                          onClick={() =>
                            updateSections((list) =>
                              list.map((x) => (x.id === s.id ? { ...x, enabled: !x.enabled } : x)),
                            )
                          }
                        >
                          {s.enabled ? <Eye /> : <EyeOff />}
                        </IconButton>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="border-t p-2">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" className="w-full" />}>
                <Plus />
                Add section
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" className="min-w-64">
                {addable.map((def) => (
                  <DropdownMenuItem key={def.type} onClick={() => addSection(def.type)}>
                    <div>
                      <div>{def.name}</div>
                      {def.description && (
                        <div className="text-xs text-muted-foreground">{def.description}</div>
                      )}
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </aside>

        {/* Center: preview */}
        <main className="flex min-w-0 flex-1 justify-center overflow-hidden p-3">
          <div
            className={cn(
              "h-full overflow-hidden rounded-lg border bg-background shadow-sm transition-[width]",
              device === "mobile" ? "w-[390px]" : "w-full",
            )}
          >
            <iframe
              ref={iframeRef}
              key={previewVersion}
              title="Store preview"
              src={`${previewUrl}&v=${previewVersion}`}
              className="h-full w-full"
            />
          </div>
        </main>

        {/* Right: settings */}
        <ReferenceOptionsContext value={references}>
        <aside className="w-80 shrink-0 overflow-y-auto border-l bg-background">
          {selected === THEME_SETTINGS ? (
            <Panel title="Theme settings" description="Colors and layout options for the whole store.">
              {schema.settings.map((f) => (
                <SettingField
                  key={f.key}
                  idPrefix="theme"
                  field={f}
                  value={doc.settings[f.key]}
                  onChange={(v) =>
                    setDoc((d) => ({ ...d, settings: { ...d.settings, [f.key]: v } }))
                  }
                  onUpload={uploadImage}
                />
              ))}
            </Panel>
          ) : selectedSection ? (
            <Panel
              title={sectionDefs[selectedSection.type]?.name ?? selectedSection.type}
              description={sectionDefs[selectedSection.type]?.description}
            >
              {(sectionDefs[selectedSection.type]?.fields ?? []).map((f) => (
                <SettingField
                  key={f.key}
                  idPrefix={selectedSection.id}
                  field={f}
                  value={selectedSection.settings[f.key]}
                  onChange={(v) => setSectionSetting(selectedSection.id, f.key, v)}
                  onUpload={uploadImage}
                />
              ))}
              {sectionDefs[selectedSection.type]?.blocks?.length ? (
                <BlocksEditor
                  key={selectedSection.id}
                  def={sectionDefs[selectedSection.type]}
                  blocks={selectedSection.blocks ?? []}
                  onChange={(blocks) => setSectionBlocks(selectedSection.id, blocks)}
                  onUpload={uploadImage}
                />
              ) : null}
              {(sectionDefs[selectedSection.type]?.fields.length ?? 0) === 0 &&
                !sectionDefs[selectedSection.type]?.blocks?.length && (
                <p className="text-sm text-muted-foreground">
                  This section&apos;s content comes from AMS. You can move, hide or remove it.
                </p>
              )}
              <Button
                variant="outline"
                className="w-full text-destructive"
                onClick={() => removeSection(selectedSection.id)}
              >
                <Trash2 />
                Remove section
              </Button>
            </Panel>
          ) : (
            <div className="p-6 text-sm text-muted-foreground">
              Click a section in the preview or in the list to edit it.
            </div>
          )}
        </aside>
        </ReferenceOptionsContext>
      </div>
    </div>
  );
}

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-5 p-4">
      <div>
        <h2 className="font-medium">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
