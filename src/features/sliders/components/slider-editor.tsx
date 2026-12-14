"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageControl } from "@/features/theme/components/setting-field";
import { uploadMediaAction } from "@/features/media/server/actions";
import { emptySlide, MAX_SLIDES } from "../slides";
import { deleteSliderAction, saveSliderAction } from "../server/actions";
import type { Slide, SliderDetails } from "../types";

export function SliderEditor({ slug, slider }: { slug: string; slider: SliderDetails }) {
  const router = useRouter();
  const [name, setName] = useState(slider.name);
  const [slides, setSlides] = useState<Slide[]>(slider.slides);
  const [saving, startSave] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function upload(file: File) {
    const fd = new FormData();
    fd.set("file", file);
    const res = await uploadMediaAction(slug, fd);
    if ("error" in res) throw new Error(res.error);
    return res.url;
  }

  function update(id: string, key: keyof Slide, value: string) {
    setSlides((list) => list.map((s) => (s.id === id ? { ...s, [key]: value } : s)));
  }

  function move(i: number, delta: -1 | 1) {
    const j = i + delta;
    if (j < 0 || j >= slides.length) return;
    setSlides((list) => {
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function save() {
    startSave(async () => {
      const res = await saveSliderAction(slug, slider.id, { name, slides });
      if ("error" in res) toast.error(res.error);
      else {
        toast.success("Slider saved");
        router.refresh();
      }
    });
  }

  function remove() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    startSave(async () => {
      const res = await deleteSliderAction(slug, slider.id);
      if (res && "error" in res) toast.error(res.error);
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-1.5 pt-6">
          <Label htmlFor="slider-name">Slider name</Label>
          <Input id="slider-name" value={name} onChange={(e) => setName(e.target.value)} />
          <p className="text-xs text-muted-foreground">Only you see this name, when picking the slider in the theme editor.</p>
        </CardContent>
      </Card>

      {slides.map((s, i) => (
        <Card key={s.id}>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">
              Slide {i + 1}
              {s.title && <span className="font-normal text-muted-foreground"> · {s.title}</span>}
            </CardTitle>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon-sm" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                <ArrowUp />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Move down"
                disabled={i === slides.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Remove slide"
                className="text-destructive"
                onClick={() => setSlides((list) => list.filter((x) => x.id !== s.id))}
              >
                <Trash2 />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`${s.id}-image`}>Image (desktop)</Label>
              <ImageControl id={`${s.id}-image`} value={s.image} onChange={(v) => update(s.id, "image", v)} onUpload={upload} />
              <p className="text-xs text-muted-foreground">Wide image, e.g. 1920×800.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${s.id}-mobile`}>Image (mobile, optional)</Label>
              <ImageControl
                id={`${s.id}-mobile`}
                value={s.mobileImage}
                onChange={(v) => update(s.id, "mobileImage", v)}
                onUpload={upload}
              />
              <p className="text-xs text-muted-foreground">e.g. 800×1000.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${s.id}-title`}>Title</Label>
              <Input id={`${s.id}-title`} value={s.title} onChange={(e) => update(s.id, "title", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${s.id}-text`}>Text</Label>
              <Textarea id={`${s.id}-text`} value={s.text} onChange={(e) => update(s.id, "text", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${s.id}-btn`}>Button text</Label>
              <Input
                id={`${s.id}-btn`}
                value={s.buttonText}
                placeholder="Leave empty for no button"
                onChange={(e) => update(s.id, "buttonText", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${s.id}-link`}>Link</Label>
              <Input
                id={`${s.id}-link`}
                value={s.buttonLink}
                placeholder="/products or https://…"
                onChange={(e) => update(s.id, "buttonLink", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Without a button, the whole slide links here.</p>
            </div>
          </CardContent>
        </Card>
      ))}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          disabled={slides.length >= MAX_SLIDES}
          onClick={() => setSlides((list) => [...list, emptySlide()])}
        >
          <Plus />
          Add slide
        </Button>
        <Button onClick={save} disabled={saving}>
          {saving && <Loader2 className="animate-spin" />}
          Save slider
        </Button>
        <Button variant={confirmDelete ? "destructive" : "ghost"} className="ml-auto" onClick={remove} disabled={saving}>
          {confirmDelete ? "Click again to delete" : "Delete slider"}
        </Button>
      </div>
    </div>
  );
}
