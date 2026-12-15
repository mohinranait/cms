"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, useTransition } from "react";
import { ArrowLeft, Check, CloudOff, ExternalLink, Laptop, Layers, Loader2, MoreHorizontal, Monitor, Paintbrush, PanelsTopLeft, Redo2, Smartphone, Tablet, Undo2, FileStack, SlidersHorizontal, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";
import { addColumn, addRow, addWidget, findNode, insertSection, newSection, removeNode } from "@/builder/document";
import { DEVICE_PREVIEW_WIDTH, DEVICES, type Device, type DocScope, type PageDoc, type PageKind, type SiteDoc } from "@/builder/types";
import { uploadMediaAction } from "@/features/media/server/actions";
import { applyLayoutTemplateAction, discardAllAction, loadPageDraftAction, publishAllAction, saveDocDraftAction, saveSiteSettingsAction } from "../server/actions";
import type { PageRecord, PageSummary } from "../server/queries";
import { editorReducer, initEditor, type Docs, type Target } from "./editor-state";
import { FieldEnv, type References } from "./field-control";
import { Inspector } from "./inspector";
import { LayoutPicker, WidgetPicker } from "./pickers";
import { PagesPanel, ThemePanel, type CurrentPageMeta } from "./side-panels";
import { StructureTree } from "./structure-tree";

type Props = {
  slug: string;
  storeName: string;
  storeUrl: string;
  previewToken: string;
  theme: { key: string; name: string; headers: { key: string; name: string }[]; footers: { key: string; name: string }[] };
  pages: PageSummary[];
  initialPage: PageRecord;
  site: SiteDoc;
  references: References;
};

const DEVICE_ICONS: Record<Device, React.ComponentType<{ className?: string }>> = { desktop: Monitor, laptop: Laptop, tablet: Tablet, mobile: Smartphone };
const SCOPES: { key: DocScope; label: string }[] = [
  { key: "header", label: "Header" },
  { key: "page", label: "Page" },
  { key: "footer", label: "Footer" },
];

const meta = (p: PageRecord): CurrentPageMeta & { path: string } => ({ id: p.id, kind: p.kind, title: p.title, slug: p.slug, seoTitle: p.seoTitle, seoDescription: p.seoDescription, seoImage: p.seoImage, path: p.path });

export function BuilderEditor(props: Props) {
  const { slug } = props;
  const [state, dispatch] = useReducer(editorReducer, { page: props.initialPage.draft, header: props.site.header, footer: props.site.footer, settings: props.site.settings } satisfies Docs, initEditor);
  const [pages, setPages] = useState(props.pages);
  const [page, setPage] = useState(() => meta(props.initialPage));
  const [scope, setScope] = useState<DocScope>("page");
  const [selected, setSelected] = useState<string | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  // On a phone or tablet, start with the matching preview size.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (window.innerWidth < 768) setDevice("mobile");
      else if (window.innerWidth < 1024) setDevice("tablet");
    });
    return () => cancelAnimationFrame(id);
  }, []);
  const [leftTab, setLeftTab] = useState<"layers" | "pages" | "theme">("layers");
  const [mobileView, setMobileView] = useState<"left" | "preview" | "right">("preview");
  const [picker, setPicker] = useState<{ columnId: string; scope: DocScope } | null>(null);
  const [layoutPicker, setLayoutPicker] = useState<{ kind: "section"; scope: DocScope; index: number } | { kind: "row"; scope: DocScope; sectionId: string } | null>(null);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");
  const [publishing, startPublish] = useTransition();
  const [loadingPage, setLoadingPage] = useState(false);
  const [unpublished, setUnpublished] = useState(pages.some((p) => p.hasChanges));
  const iframe = useRef<HTMLIFrameElement>(null);
  const latest = useRef(state);
  const pageRef = useRef(page);
  useLayoutEffect(() => {
    latest.current = state;
    pageRef.current = page;
  });

  const doc = state.docs[scope];
  const pageKind: PageKind | "header" | "footer" = scope === "page" ? (page.kind as PageKind) : scope;
  const previewUrl = useMemo(() => `${props.storeUrl}${page.path}?__preview=${encodeURIComponent(props.previewToken)}&__builder=1`, [props.storeUrl, page.path, props.previewToken]);

  const post = useCallback((data: Record<string, unknown>) => iframe.current?.contentWindow?.postMessage(data, "*"), []);
  const edit = useCallback((target: Target, value: PageDoc | Docs["settings"], key?: string) => dispatch({ type: "edit", target, value, key }), []);
  const select = useCallback((id: string | null) => setSelected(id), []);

  // ---- Saving (debounced) -------------------------------------------------------------------
  const saving = useRef(false);
  const save = useCallback(async () => {
    if (saving.current) return;
    const snapshot = latest.current.docs;
    const targets = [...latest.current.dirty];
    if (!targets.length) return;
    saving.current = true;
    setSaveStatus("saving");
    try {
      const pageId = pageRef.current.id;
      const results = await Promise.all(
        targets.map((t) =>
          t === "settings" ? saveSiteSettingsAction(slug, snapshot.settings) : t === "page" ? saveDocDraftAction(slug, { scope: "page", pageId }, snapshot.page) : saveDocDraftAction(slug, { scope: t }, snapshot[t]),
        ),
      );
      const failed = results.find((r) => !r.ok);
      if (failed) throw new Error(failed.error ?? "Couldn't save");
      dispatch({ type: "saved", targets, docs: snapshot });
      setSaveStatus("saved");
      setUnpublished(true);
      if (targets.includes("page")) setPages((list) => list.map((p) => (p.id === pageId ? { ...p, hasChanges: true } : p)));
      post({ type: "akaar:refresh" });
    } catch (err) {
      setSaveStatus("error");
      toast.error(err instanceof Error ? err.message : "Couldn't save. Check your connection.");
    } finally {
      saving.current = false;
    }
  }, [slug, post]);

  useEffect(() => {
    if (!state.dirty.length) return;
    const t = window.setTimeout(save, 700);
    return () => window.clearTimeout(t);
  }, [state.docs, state.dirty, save]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (latest.current.dirty.length) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  // ---- Preview messages ----------------------------------------------------------------------
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== iframe.current?.contentWindow) return;
      const data = e.data as { type?: string; id?: string; scope?: DocScope; columnId?: string; index?: number } | null;
      if (!data?.type?.startsWith("akaar:")) return;
      const s = data.scope === "header" || data.scope === "footer" ? data.scope : "page";
      if (data.type === "akaar:ready") post({ type: "akaar:focus", id: selected });
      if (data.type === "akaar:select" && data.id) {
        setScope(s);
        setSelected(data.id);
        setLeftTab("layers");
        if (window.innerWidth < 1024) setMobileView("right");
      }
      if (data.type === "akaar:add-widget" && data.columnId) {
        setScope(s);
        setPicker({ columnId: data.columnId, scope: s });
      }
      if (data.type === "akaar:add-section") setLayoutPicker({ kind: "section", scope: s, index: data.index ?? 0 });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [post, selected]);

  useEffect(() => post({ type: "akaar:focus", id: selected }), [selected, post]);

  // ---- Keyboard shortcuts ---------------------------------------------------------------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]");
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !typing) {
        e.preventDefault();
        dispatch({ type: e.shiftKey ? "redo" : "undo" });
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y" && !typing) {
        e.preventDefault();
        dispatch({ type: "redo" });
      } else if ((e.key === "Delete" || e.key === "Backspace") && !typing && selected) {
        const d = latest.current.docs[scope];
        if (findNode(d, selected)) {
          e.preventDefault();
          edit(scope, removeNode(d, selected));
          setSelected(null);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, scope, edit]);

  // ---- Actions -----------------------------------------------------------------------------------
  const openPage = useCallback(
    async (id: string): Promise<void> => {
      if (id === pageRef.current.id) return;
      await save();
      setLoadingPage(true);
      const record = await loadPageDraftAction(slug, id);
      setLoadingPage(false);
      if (!record) return void toast.error("Page not found");
      dispatch({ type: "load-page", page: record.draft });
      setPage(meta(record));
      const summary: PageSummary = { id: record.id, kind: record.kind, title: record.title, slug: record.slug, path: record.path, published: record.published, hasChanges: record.hasChanges, updatedAt: record.updatedAt };
      setPages((list) => (list.some((p) => p.id === record.id) ? list.map((p) => (p.id === record.id ? summary : p)) : [...list, summary]));
      setScope("page");
      setSelected(null);
      setLeftTab("layers");
      window.history.replaceState(null, "", `?page=${record.id}`);
    },
    [slug, save],
  );

  const publish = (): void =>
    startPublish(async () => {
      await save();
      const r = await publishAllAction(slug);
      if (!r.ok) return void toast.error(r.error ?? "Couldn't publish");
      setPages((list) => list.map((p) => ({ ...p, hasChanges: false, published: true })));
      setUnpublished(false);
      toast.success("Published. Your store is live with these changes.");
    });

  const discard = () => {
    if (!window.confirm("Throw away all unpublished changes on every page, the header, footer and theme settings?")) return;
    startPublish(async () => {
      await discardAllAction(slug);
      window.location.reload();
    });
  };

  const upload = useCallback(
    async (file: File) => {
      const fd = new FormData();
      fd.set("file", file);
      const r = await uploadMediaAction(slug, fd);
      if ("error" in r) throw new Error(r.error);
      return r.url;
    },
    [slug],
  );

  const applyTemplate = async (part: "header" | "footer", key: string): Promise<void> => {
    await save();
    const r = await applyLayoutTemplateAction(slug, part, key);
    if (!r.ok || !r.doc) return void toast.error(r.error ?? "Template not found");
    dispatch({ type: "replace", target: part, value: r.doc });
    setScope(part);
    setUnpublished(true);
    post({ type: "akaar:refresh" });
    toast.success(`${part === "header" ? "Header" : "Footer"} template applied`);
  };

  // ---- Preview sizing (scaled to fit) ---------------------------------------------------------------
  const frameBox = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 1200, h: 800 });
  useLayoutEffect(() => {
    const el = frameBox.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setBox({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const targetW = DEVICE_PREVIEW_WIDTH[device] ?? Math.max(box.w, 1280);
  const scale = Math.min(1, box.w / targetW);

  const envValue = useMemo(() => ({ references: props.references, upload, device }), [props.references, upload, device]);
  const statusIcon = saveStatus === "saving" ? <Loader2 className="size-3.5 animate-spin" /> : saveStatus === "error" ? <CloudOff className="size-3.5 text-destructive" /> : <Check className="size-3.5 text-emerald-600" />;
  const statusText = saveStatus === "saving" || state.dirty.length ? "Saving…" : saveStatus === "error" ? "Not saved" : unpublished ? "Draft saved" : "Published";

  const left = (
    <div className="flex h-full min-h-0 flex-col">
      <div role="tablist" className="grid grid-cols-3 border-b">
        {(
          [
            ["layers", "Layers", Layers],
            ["pages", "Pages", FileStack],
            ["theme", "Theme", Paintbrush],
          ] as const
        ).map(([key, label, Icon]) => (
          <button key={key} type="button" role="tab" aria-selected={leftTab === key} onClick={() => setLeftTab(key)} className={cn("flex items-center justify-center gap-1.5 border-b-2 border-transparent py-2.5 text-xs font-medium text-muted-foreground", leftTab === key && "border-primary text-foreground")}>
            <Icon className="size-3.5" />
            {label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {leftTab === "layers" && (
          <div className="space-y-3">
            <div role="radiogroup" aria-label="Part of the page" className="grid grid-cols-3 rounded-md bg-muted p-0.5">
              {SCOPES.map((s) => (
                <button key={s.key} type="button" role="radio" aria-checked={scope === s.key} onClick={() => (setScope(s.key), setSelected(null))} className={cn("rounded px-2 py-1 text-xs font-medium text-muted-foreground", scope === s.key && "bg-background text-foreground shadow-sm")}>
                  {s.label}
                </button>
              ))}
            </div>
            {scope !== "page" && <p className="px-1 text-[11px] text-muted-foreground">The {scope} is shared by every page.</p>}
            <StructureTree
              doc={doc}
              selectedId={selected}
              onSelect={(id) => {
                setSelected(id);
                if (window.innerWidth < 1024) setMobileView("right");
              }}
              onChange={(d) => edit(scope, d)}
              onAddWidget={(columnId) => setPicker({ columnId, scope })}
              onAddSection={(index) => setLayoutPicker({ kind: "section", scope, index })}
              onAddRow={(sectionId) => setLayoutPicker({ kind: "row", scope, sectionId })}
              onAddColumn={(rowId) => {
                const r = addColumn(doc, rowId);
                edit(scope, r.doc);
                setSelected(r.column.id);
              }}
            />
          </div>
        )}
        {leftTab === "pages" && <PagesPanel slug={slug} pages={pages} currentId={page.id} current={page} onOpen={openPage} onCreated={(id) => void openPage(id)} />}
        {leftTab === "theme" && <ThemePanel settings={state.docs.settings} onChange={(s) => edit("settings", s, "site")} headers={props.theme.headers} footers={props.theme.footers} onApplyTemplate={applyTemplate} />}
      </div>
    </div>
  );

  return (
    <FieldEnv value={envValue}>
      <div className="flex h-svh flex-col overflow-hidden bg-muted/40">
        {/* Top bar */}
        <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-2 sm:px-3">
          <Button variant="ghost" size="icon-sm" nativeButton={false} render={<Link href={`/admin/${slug}/theme`} aria-label="Back to admin" />}>
            <ArrowLeft />
          </Button>
          <div className="hidden min-w-0 flex-col leading-tight md:flex">
            <span className="truncate text-sm font-semibold">{props.storeName}</span>
            <span className="truncate text-[11px] text-muted-foreground">{props.theme.name} theme</span>
          </div>
          <NativeSelect size="sm" className="w-36 sm:w-44" value={page.id} onChange={(e) => openPage(e.target.value)} aria-label="Page">
            {pages.map((p) => (
              <NativeSelectOption key={p.id} value={p.id}>
                {p.title}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          {loadingPage && <Loader2 className="size-4 animate-spin text-muted-foreground" />}

          <div className="mx-auto hidden items-center rounded-md border p-0.5 sm:flex" role="radiogroup" aria-label="Device">
            {DEVICES.map((d) => {
              const Icon = DEVICE_ICONS[d];
              return (
                <button key={d} type="button" role="radio" aria-checked={device === d} title={d[0].toUpperCase() + d.slice(1)} onClick={() => setDevice(d)} className={cn("rounded p-1.5 text-muted-foreground hover:text-foreground", device === d && "bg-primary text-primary-foreground hover:text-primary-foreground")}>
                  <Icon className="size-4" />
                </button>
              );
            })}
          </div>

          <div className="ml-auto flex items-center gap-1 sm:ml-0">
            <span className="hidden items-center gap-1 text-xs text-muted-foreground lg:inline-flex">
              {statusIcon}
              {statusText}
            </span>
            <Button variant="ghost" size="icon-sm" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!state.past.length} onClick={() => dispatch({ type: "undo" })}>
              <Undo2 />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Redo" title="Redo (Ctrl+Shift+Z)" disabled={!state.future.length} onClick={() => dispatch({ type: "redo" })}>
              <Redo2 />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More" />}>
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-52">
                <DropdownMenuItem render={<a href={`${props.storeUrl}${page.path === "/products/__sample" || page.path === "/category/__sample" ? "" : page.path}`} target="_blank" rel="noreferrer" />}>
                  <ExternalLink />
                  View live store
                </DropdownMenuItem>
                <DropdownMenuItem render={<a href={previewUrl.replace("&__builder=1", "")} target="_blank" rel="noreferrer" />}>
                  <Eye />
                  Preview draft in new tab
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={discard} disabled={!unpublished}>
                  Discard unpublished changes
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button size="sm" onClick={publish} disabled={publishing || (!unpublished && !state.dirty.length)}>
              {publishing && <Loader2 className="animate-spin" />}
              Publish
            </Button>
          </div>
        </header>

        {/* Small screens: one panel at a time */}
        <div className="grid shrink-0 grid-cols-3 border-b bg-background lg:hidden" role="tablist">
          {(
            [
              ["left", "Structure", PanelsTopLeft],
              ["preview", "Preview", Monitor],
              ["right", "Settings", SlidersHorizontal],
            ] as const
          ).map(([key, label, Icon]) => (
            <button key={key} type="button" role="tab" aria-selected={mobileView === key} onClick={() => setMobileView(key)} className={cn("flex items-center justify-center gap-1.5 border-b-2 border-transparent py-2 text-xs font-medium text-muted-foreground", mobileView === key && "border-primary text-foreground")}>
              <Icon className="size-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex min-h-0 flex-1">
          <aside className={cn("w-full shrink-0 border-r bg-background lg:block lg:w-72", mobileView === "left" ? "block" : "hidden")}>{left}</aside>

          <main className={cn("min-w-0 flex-1 flex-col lg:flex", mobileView === "preview" ? "flex" : "hidden")}>
            <div className="flex items-center justify-center gap-1 border-b bg-background py-1.5 sm:hidden" role="radiogroup" aria-label="Device">
              {DEVICES.map((d) => {
                const Icon = DEVICE_ICONS[d];
                return (
                  <button key={d} type="button" role="radio" aria-checked={device === d} aria-label={d} onClick={() => setDevice(d)} className={cn("rounded p-1.5 text-muted-foreground", device === d && "bg-primary text-primary-foreground")}>
                    <Icon className="size-4" />
                  </button>
                );
              })}
            </div>
            <div ref={frameBox} className="relative min-h-0 flex-1 overflow-hidden p-0 sm:p-3">
              <div className="mx-auto h-full overflow-hidden bg-white shadow-sm ring-1 ring-black/5 sm:rounded-lg" style={{ width: targetW * scale }}>
                <iframe
                  ref={iframe}
                  key={previewUrl}
                  src={previewUrl}
                  title="Store preview"
                  className="origin-top-left border-0 bg-white"
                  style={{ width: targetW, height: box.h / scale, transform: `scale(${scale})` }}
                />
              </div>
            </div>
          </main>

          <aside className={cn("w-full shrink-0 border-l bg-background lg:block lg:w-80", mobileView === "right" ? "block" : "hidden")}>
            <Inspector doc={doc} selectedId={selected} onSelect={select} onChange={(d, key) => edit(scope, d, key)} />
          </aside>
        </div>
      </div>

      <WidgetPicker
        open={picker !== null}
        onOpenChange={(o) => !o && setPicker(null)}
        pageKind={picker?.scope === "header" || picker?.scope === "footer" ? picker.scope : pageKind}
        onPick={(type) => {
          if (!picker) return;
          const target = picker.scope;
          const r = addWidget(latest.current.docs[target], picker.columnId, type);
          edit(target, r.doc);
          setScope(target);
          setSelected(r.widget.id);
          setPicker(null);
          if (window.innerWidth < 1024) setMobileView("right");
        }}
      />
      <LayoutPicker
        open={layoutPicker !== null}
        onOpenChange={(o) => !o && setLayoutPicker(null)}
        title={layoutPicker?.kind === "row" ? "Add a row" : "Add a section"}
        onPick={(layout) => {
          if (!layoutPicker) return;
          const target = layoutPicker.scope;
          const d = latest.current.docs[target];
          if (layoutPicker.kind === "section") {
            const section = newSection(layout);
            edit(target, insertSection(d, section, layoutPicker.index));
            setSelected(section.id);
          } else {
            const r = addRow(d, layoutPicker.sectionId, layout);
            edit(target, r.doc);
            setSelected(r.row.id);
          }
          setScope(target);
          setLayoutPicker(null);
        }}
      />
    </FieldEnv>
  );
}
