"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { FileText, Home, Loader2, Lock, Plus, Settings2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { TextareaField } from "@/components/forms/textarea-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";
import { initialFormState, type FormState } from "@/lib/form-state";
import { SITE_FIELDS } from "@/builder/site-settings";
import type { Settings } from "@/builder/types";
import { createPageAction, deletePageAction, updatePageMetaAction } from "../server/actions";
import type { PageSummary } from "../server/queries";
import { FieldList } from "./field-control";

// ---- Pages ------------------------------------------------------------------------------

export type CurrentPageMeta = { id: string; kind: string; title: string; slug: string; seoTitle: string; seoDescription: string; seoImage: string };

export function PagesPanel({ slug, pages, currentId, onOpen, onCreated, current }: { slug: string; pages: PageSummary[]; currentId: string; onOpen: (id: string) => void; onCreated: (id: string) => void; current: CurrentPageMeta }) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const system = pages.filter((p) => p.kind !== "custom");
  const custom = pages.filter((p) => p.kind === "custom");

  const item = (p: PageSummary) => (
    <button
      key={p.id}
      type="button"
      onClick={() => onOpen(p.id)}
      className={cn("flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] hover:bg-muted", p.id === currentId && "bg-primary/10 text-primary")}
    >
      {p.kind === "home" ? <Home className="size-3.5 shrink-0" /> : p.kind === "custom" ? <FileText className="size-3.5 shrink-0" /> : <Lock className="size-3.5 shrink-0 opacity-60" />}
      <span className="min-w-0 flex-1 truncate">{p.title}</span>
      {p.hasChanges && <span className="size-1.5 shrink-0 rounded-full bg-amber-500" title="Unpublished changes" />}
      {!p.published && <Badge variant="secondary" className="h-4 px-1 text-[9px]">Draft</Badge>}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button type="button" size="sm" className="flex-1" onClick={() => setCreating(true)}>
          <Plus />
          New page
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setEditing(true)} title="Settings of the open page">
          <Settings2 />
          Page settings
        </Button>
      </div>
      <section className="space-y-1">
        <h4 className="px-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Your pages</h4>
        {custom.length ? custom.map(item) : <p className="px-2 text-xs text-muted-foreground">No custom pages yet.</p>}
      </section>
      <section className="space-y-1">
        <h4 className="px-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Store pages</h4>
        {system.map(item)}
      </section>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New page</DialogTitle>
            <DialogDescription>For example About us, Services or a landing page. It stays a draft until you publish.</DialogDescription>
          </DialogHeader>
          <NewPageForm
            slug={slug}
            onDone={(id) => {
              setCreating(false);
              onCreated(id);
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Page settings</DialogTitle>
            <DialogDescription>Title, address and how the page looks in Google and when shared.</DialogDescription>
          </DialogHeader>
          <PageMetaForm key={current.id} slug={slug} page={current} />
          {current.kind === "custom" && (
            <Button
              type="button"
              variant="ghost"
              className="justify-self-start text-destructive"
              disabled={pending}
              onClick={() => {
                if (!window.confirm(`Delete the page “${current.title}”? This can't be undone.`)) return;
                start(async () => {
                  const r = await deletePageAction(slug, current.id);
                  if (!r.ok) return void toast.error(r.error ?? "Couldn't delete");
                  toast.success("Page deleted");
                  setEditing(false);
                  onOpen(pages.find((p) => p.kind === "home")?.id ?? pages[0].id);
                });
              }}
            >
              {pending ? <Loader2 className="animate-spin" /> : <Trash2 />}
              Delete page
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NewPageForm({ slug, onDone }: { slug: string; onDone: (id: string) => void }) {
  const [state, action] = useActionState(createPageAction.bind(null, slug), initialFormState as FormState & { pageId?: string });
  // Report each created page once (the effect re-runs when onDone changes).
  const reported = useRef<string | null>(null);
  useEffect(() => {
    if (state.pageId && reported.current !== state.pageId) {
      reported.current = state.pageId;
      onDone(state.pageId);
    }
  }, [state.pageId, onDone]);
  return (
    <form action={action} noValidate>
      <FieldGroup>
        <FormMessage state={state.success ? {} : state} />
        <TextField name="title" label="Title" placeholder="About us" defaultValue={state.values?.title} errors={state.fieldErrors?.title} autoFocus required />
        <TextField name="slug" label="URL" placeholder="about-us" description="Lowercase letters, numbers and hyphens. The page will be at /pages/<url>." defaultValue={state.values?.slug} errors={state.fieldErrors?.slug} />
        <SubmitButton>Create page</SubmitButton>
      </FieldGroup>
    </form>
  );
}

function PageMetaForm({ slug, page }: { slug: string; page: CurrentPageMeta }) {
  const [state, action] = useActionState(updatePageMetaAction.bind(null, slug, page.id), initialFormState);
  const v = (k: keyof CurrentPageMeta) => state.values?.[k] ?? page[k];
  return (
    <form action={action} noValidate>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField name="title" label="Title" defaultValue={v("title")} errors={state.fieldErrors?.title} required />
        {page.kind === "custom" && <TextField name="slug" label="URL" defaultValue={v("slug")} description={`/pages/${v("slug")}`} errors={state.fieldErrors?.slug} />}
        <TextField name="seoTitle" label="SEO title" placeholder={v("title")} defaultValue={v("seoTitle")} errors={state.fieldErrors?.seoTitle} />
        <TextareaField name="seoDescription" label="SEO description" rows={3} defaultValue={v("seoDescription")} errors={state.fieldErrors?.seoDescription} />
        <TextField name="seoImage" label="Share image URL" defaultValue={v("seoImage")} errors={state.fieldErrors?.seoImage} />
        <SubmitButton>Save</SubmitButton>
      </FieldGroup>
    </form>
  );
}

// ---- Theme settings ---------------------------------------------------------------------------

export function ThemePanel({ settings, onChange, headers, footers, onApplyTemplate }: { settings: Settings; onChange: (s: Settings) => void; headers: { key: string; name: string }[]; footers: { key: string; name: string }[]; onApplyTemplate: (part: "header" | "footer", key: string) => Promise<void> }) {
  const [header, setHeader] = useState(headers[0]?.key ?? "");
  const [footer, setFooter] = useState(footers[0]?.key ?? "");
  const [busy, setBusy] = useState<"header" | "footer" | null>(null);
  const apply = async (part: "header" | "footer", key: string) => {
    if (!window.confirm(`Replace your ${part} with this template? You can undo it.`)) return;
    setBusy(part);
    await onApplyTemplate(part, key);
    setBusy(null);
  };
  const template = (part: "header" | "footer", list: { key: string; name: string }[], value: string, set: (v: string) => void) => (
    <div className="space-y-1.5">
      <span className="text-xs font-medium capitalize">{part} design</span>
      <div className="flex gap-2">
        <NativeSelect className="w-full min-w-0 flex-1" value={value} onChange={(e) => set(e.target.value)} aria-label={`${part} template`}>
          {list.map((t) => (
            <NativeSelectOption key={t.key} value={t.key}>
              {t.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Button type="button" size="sm" variant="outline" disabled={busy !== null} onClick={() => apply(part, value)}>
          {busy === part && <Loader2 className="animate-spin" />}
          Apply
        </Button>
      </div>
    </div>
  );
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h4 className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Header & footer templates</h4>
        {template("header", headers, header, setHeader)}
        {template("footer", footers, footer, setFooter)}
        <p className="text-[11px] text-muted-foreground">After applying, edit the header and footer like any page: switch the structure list to Header or Footer.</p>
      </section>
      <FieldList fields={SITE_FIELDS} settings={settings} onChange={onChange} idPrefix="site" />
    </div>
  );
}
