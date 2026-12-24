"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2 } from "lucide-react";
import TemplateCover from "@/components/invite/TemplateCover";
import type { CategoryDef } from "@/lib/invite/catalog";
import { FONT_LABELS } from "@/lib/invite/fonts";
import {
  BORDERS,
  FONT_KEYS,
  GALLERY_LAYOUTS,
  HERO_LAYOUTS,
  IMAGE_SHAPES,
  OCCASIONS,
  OCCASION_LABELS,
  ORNAMENTS,
  SCHEDULE_LAYOUTS,
  SECTION_KEYS,
  type SectionKey,
  type TemplateColors,
  type TemplateConfig,
} from "@/lib/invite/types";

interface TemplateEditorProps {
  initial: TemplateConfig;
  isNew: boolean;
  categories: CategoryDef[];
  onSave: (config: TemplateConfig) => Promise<string>;
  onCancel: () => void;
}

const COLOR_LABELS: Record<keyof TemplateColors, string> = {
  background: "Background",
  surface: "Surface",
  ink: "Text",
  muted: "Muted text",
  accent: "Accent",
  accent2: "Second accent",
};

function Select<T extends string>({ label, value, options, onChange, format }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void; format?: (v: T) => string }) {
  return (
    <label>
      <span className="label">{label}</span>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {format ? format(o) : o}
          </option>
        ))}
      </select>
    </label>
  );
}

function Fieldset({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-6">
      <legend className="eyebrow pr-3">{title}</legend>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

/** Structured editor for a TemplateConfig, validated again on the server. */
export default function TemplateEditor({ initial, isNew, categories, onSave, onCancel }: TemplateEditorProps) {
  const [t, setT] = useState<TemplateConfig>(initial);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const set = <K extends keyof TemplateConfig>(k: K, v: TemplateConfig[K]) => setT((p) => ({ ...p, [k]: v }));
  const setLayout = <K extends keyof TemplateConfig["layout"]>(k: K, v: TemplateConfig["layout"][K]) => setT((p) => ({ ...p, layout: { ...p.layout, [k]: v } }));
  const toggle = <V extends string>(list: V[], v: V) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const moveSection = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= t.sections.length) return;
    const next = [...t.sections];
    [next[i], next[j]] = [next[j], next[i]];
    set("sections", next);
  };

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("kind", "template-preview");
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      set("previewImage", data.url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(await onSave(t));
    setSaving(false);
  }

  return (
    <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="grid gap-8">
        {t.interactive && (
          <p className="rounded-[10px] border border-line bg-beige/70 px-4 py-3 text-[14px] text-charcoal">
            This is an interactive design, so it draws itself. Its name, text, categories, image and visibility can be changed here. Fonts, colours, layout and sections below have no effect on it.
          </p>
        )}
        <Fieldset title="Identity">
          <label>
            <span className="label">Name</span>
            <input className="field" required minLength={2} maxLength={80} value={t.name} onChange={(e) => set("name", e.target.value)} />
          </label>
          <label>
            <span className="label">Id (used in links)</span>
            <input
              className="field"
              required
              pattern="[a-z0-9-]{3,60}"
              value={t.id}
              disabled={!isNew}
              onChange={(e) => set("id", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
            />
          </label>
          <label className="sm:col-span-2">
            <span className="label">Descriptor (one line)</span>
            <input className="field" maxLength={120} value={t.descriptor} onChange={(e) => set("descriptor", e.target.value)} />
          </label>
          <label className="sm:col-span-2">
            <span className="label">Description</span>
            <textarea className="field" maxLength={600} value={t.description} onChange={(e) => set("description", e.target.value)} />
          </label>
          <div className="sm:col-span-2">
            <p className="label">Categories (first checked is primary)</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <label key={c.slug} className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px] has-[:checked]:border-espresso has-[:checked]:bg-ivory">
                  <input type="checkbox" className="accent-[#352B27]" checked={t.categories.includes(c.slug)} onChange={() => set("categories", toggle(t.categories, c.slug))} />
                  {c.name}
                </label>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <p className="label">Occasions</p>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((o) => (
                <label key={o} className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px] has-[:checked]:border-espresso has-[:checked]:bg-ivory">
                  <input type="checkbox" className="accent-[#352B27]" checked={t.occasions.includes(o)} onChange={() => set("occasions", toggle(t.occasions, o))} />
                  {OCCASION_LABELS[o]}
                </label>
              ))}
            </div>
          </div>
        </Fieldset>

        <Fieldset title="Typography">
          <Select label="Headings" value={t.fonts.heading} options={FONT_KEYS} format={(f) => FONT_LABELS[f]} onChange={(v) => set("fonts", { ...t.fonts, heading: v })} />
          <Select label="Body" value={t.fonts.body} options={FONT_KEYS} format={(f) => FONT_LABELS[f]} onChange={(v) => set("fonts", { ...t.fonts, body: v })} />
          <Select label="Script (names)" value={t.fonts.script} options={FONT_KEYS} format={(f) => FONT_LABELS[f]} onChange={(v) => set("fonts", { ...t.fonts, script: v })} />
          <Select label="Heading case" value={t.layout.headingCase} options={["upper", "title"] as const} onChange={(v) => setLayout("headingCase", v)} />
        </Fieldset>

        <Fieldset title="Colour">
          {(Object.keys(COLOR_LABELS) as (keyof TemplateColors)[]).map((k) => (
            <label key={k} className="flex items-center gap-3">
              <input
                type="color"
                value={t.colors[k]}
                onChange={(e) => set("colors", { ...t.colors, [k]: e.target.value.toUpperCase() })}
                className="h-10 w-12 cursor-pointer rounded-[8px] border border-line bg-transparent"
                aria-label={COLOR_LABELS[k]}
              />
              <span className="text-[14px]">
                {COLOR_LABELS[k]} <span className="text-charcoal">{t.colors[k]}</span>
              </span>
            </label>
          ))}
        </Fieldset>

        <Fieldset title="Layout & decoration">
          <Select label="Opening layout" value={t.layout.hero} options={HERO_LAYOUTS} onChange={(v) => setLayout("hero", v)} />
          <Select label="Schedule" value={t.layout.schedule} options={SCHEDULE_LAYOUTS} onChange={(v) => setLayout("schedule", v)} />
          <Select label="Gallery" value={t.layout.gallery} options={GALLERY_LAYOUTS} onChange={(v) => setLayout("gallery", v)} />
          <Select label="Photo shape" value={t.layout.imageShape} options={IMAGE_SHAPES} onChange={(v) => setLayout("imageShape", v)} />
          <Select label="Alignment" value={t.layout.align} options={["center", "left"] as const} onChange={(v) => setLayout("align", v)} />
          <Select label="Motif" value={t.ornament} options={ORNAMENTS} onChange={(v) => set("ornament", v)} />
          <Select label="Border" value={t.border} options={BORDERS} onChange={(v) => set("border", v)} />
          <Select label="Texture" value={t.texture} options={["paper", "linen", "none"] as const} onChange={(v) => set("texture", v)} />
        </Fieldset>

        <fieldset className="border-t border-line pt-6">
          <legend className="eyebrow pr-3">Sections, in order</legend>
          <ol className="mt-4 grid gap-2">
            {t.sections.map((s, i) => (
              <li key={s} className="flex items-center gap-2 rounded-[10px] border border-line bg-cream px-3 py-2 text-[14px]">
                <span className="w-6 font-serif text-gold">{i + 1}</span>
                <span className="flex-1 capitalize">{s}</span>
                <button type="button" className="grid h-8 w-8 place-items-center rounded-full hover:bg-beige disabled:opacity-30" disabled={i === 0} onClick={() => moveSection(i, -1)} aria-label={`Move ${s} up`}>
                  <ArrowUp size={14} />
                </button>
                <button type="button" className="grid h-8 w-8 place-items-center rounded-full hover:bg-beige disabled:opacity-30" disabled={i === t.sections.length - 1} onClick={() => moveSection(i, 1)} aria-label={`Move ${s} down`}>
                  <ArrowDown size={14} />
                </button>
                <button type="button" className="text-[12.5px] text-[#9A4A3F] hover:underline disabled:opacity-30" disabled={s === "hero"} onClick={() => set("sections", t.sections.filter((x) => x !== s))}>
                  Remove
                </button>
              </li>
            ))}
          </ol>
          {SECTION_KEYS.some((k) => !t.sections.includes(k)) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {SECTION_KEYS.filter((k) => !t.sections.includes(k)).map((k: SectionKey) => (
                <button key={k} type="button" className="rounded-full border border-line px-3 py-1.5 text-[12.5px] capitalize hover:border-espresso" onClick={() => set("sections", [...t.sections, k])}>
                  + {k}
                </button>
              ))}
            </div>
          )}
        </fieldset>

        <fieldset className="border-t border-line pt-6">
          <legend className="eyebrow pr-3">Publishing</legend>
          <div className="mt-4 flex flex-wrap gap-6 text-[14px]">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="accent-[#352B27]" checked={t.active !== false} onChange={(e) => set("active", e.target.checked)} /> Visible to customers
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="accent-[#352B27]" checked={Boolean(t.isNew)} onChange={(e) => set("isNew", e.target.checked)} /> Mark as new
            </label>
          </div>
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-8 lg:self-start">
        <p className="label">Live cover</p>
        <div className="overflow-hidden rounded-[6px] border border-line">
          <TemplateCover template={t} />
        </div>
        <div className="mt-5">
          <p className="label">Gallery preview image (optional)</p>
          <label className="btn btn-outline btn-sm cursor-pointer">
            {uploading ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={14} aria-hidden="true" />}
            {t.previewImage ? "Replace image" : "Upload image"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
          </label>
          {t.previewImage && (
            <button type="button" className="ml-3 text-[12.5px] text-charcoal underline" onClick={() => set("previewImage", undefined)}>
              Remove
            </button>
          )}
          <p className="mt-2 text-[12px] text-charcoal/80">Without one, the live cover above is shown in the gallery.</p>
        </div>
        {error && (
          <p role="alert" className="mt-5 rounded-[10px] border border-[#C9A6A0] bg-[#F7EEEB] px-3 py-2 text-[13px] text-[#7F3F35]">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-2">
          <button type="submit" className="btn" disabled={saving}>
            {saving && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
            {isNew ? "Create template" : "Save changes"}
          </button>
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </aside>
    </form>
  );
}
