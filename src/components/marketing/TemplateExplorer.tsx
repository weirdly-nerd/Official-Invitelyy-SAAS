"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check, Eye } from "lucide-react";
import TemplateCover from "@/components/invite/TemplateCover";
import type { CategoryDef } from "@/lib/invite/catalog";
import type { TemplateConfig } from "@/lib/invite/types";
import TemplatePreviewModal from "./TemplatePreviewModal";

interface TemplateExplorerProps {
  templates: TemplateConfig[];
  categories: CategoryDef[];
  initialCategory?: string;
  /** Show only the first N for the current filter */
  limit?: number;
  /** Builder mode: choosing a card selects it instead of navigating */
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Keep ?category= in the URL (templates page) */
  syncUrl?: boolean;
}

export default function TemplateExplorer({ templates, categories, initialCategory = "all", limit, selectedId, onSelect, syncUrl }: TemplateExplorerProps) {
  const [category, setCategory] = useState(initialCategory);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const usedCategories = useMemo(() => categories.filter((c) => templates.some((t) => t.categories.includes(c.slug))), [categories, templates]);
  const filtered = useMemo(() => (category === "all" ? templates : templates.filter((t) => t.categories.includes(category))), [templates, category]);
  const shown = limit ? filtered.slice(0, limit) : filtered;
  const preview = templates.find((t) => t.id === previewId);
  const nameOf = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug;

  function choose(slug: string) {
    setCategory(slug);
    if (syncUrl) {
      const url = new URL(window.location.href);
      if (slug === "all") url.searchParams.delete("category");
      else url.searchParams.set("category", slug);
      window.history.replaceState(null, "", url);
    }
  }

  return (
    <div>
      <div className="no-scrollbar -mx-[var(--gutter,0px)] flex gap-2 overflow-x-auto pb-2" role="toolbar" aria-label="Filter designs by category">
        {[{ slug: "all", name: "All Designs" }, ...usedCategories].map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => choose(c.slug)}
            aria-pressed={category === c.slug}
            className="min-h-[40px] shrink-0 rounded-full border border-line-strong px-4 py-2 text-[13px] font-medium text-charcoal transition duration-200 active:scale-[0.97] hover:border-espresso hover:text-espresso aria-pressed:border-espresso aria-pressed:bg-espresso aria-pressed:text-ivory"
            style={{ borderColor: category === c.slug ? undefined : "var(--line-strong)" }}
          >
            {c.name}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {filtered.length} designs shown
      </p>

      {shown.length === 0 ? (
        <p className="mt-16 text-center text-charcoal">No designs in this category yet — try another.</p>
      ) : (
        <ul className="mt-9 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((t, i) => {
            const selected = selectedId === t.id;
            return (
              <li key={t.id} className="rise-in" style={{ ["--delay" as string]: `${Math.min(i, 6) * 0.05}s` }}>
                <article className="group">
                  <div
                    className={`stationery relative overflow-hidden rounded-[12px] bg-cream ring-1 ring-inset ring-espresso/8 transition-[box-shadow,transform] duration-300 ease-out group-hover:-translate-y-0.5 ${
                      selected ? "ring-2 ring-espresso ring-offset-4 ring-offset-ivory" : ""
                    }`}
                  >
                    <div className="transition-transform duration-500 ease-out group-hover:scale-[1.02]">
                      <TemplateCover template={t} />
                    </div>
                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[rgba(36,28,25,.68)] via-[rgba(36,28,25,.10)] to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-champagne">{nameOf(t.categories[0])}</p>
                      <p className="display mt-1 text-[22px] text-ivory">{t.name}</p>
                      <div className="mt-4 flex gap-2">
                        <button type="button" tabIndex={-1} onClick={() => setPreviewId(t.id)} className="btn btn-light btn-sm">
                          <Eye size={14} aria-hidden="true" /> Preview
                        </button>
                        {onSelect ? (
                          <button type="button" tabIndex={-1} onClick={() => onSelect(t.id)} className="btn btn-sm" style={{ background: "#FFFEFA22", border: "1px solid #FFFEFA66" }}>
                            {selected ? <Check size={14} aria-hidden="true" /> : null}
                            {selected ? "Selected" : "Use This Design"}
                          </button>
                        ) : (
                          <Link tabIndex={-1} href={`/create?template=${t.id}`} className="btn btn-sm" style={{ background: "#FFFEFA22", border: "1px solid #FFFEFA66" }}>
                            Use This Design
                          </Link>
                        )}
                      </div>
                    </div>
                    {t.isNew && <span className="absolute left-4 top-4 rounded-full bg-cream px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em]">New</span>}
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="display text-[21px] tracking-[-0.02em]">{t.name}</h3>
                      <p className="mt-1 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-gold">{nameOf(t.categories[0])}</p>
                      <p className="mt-1.5 text-[14px] leading-[1.5] text-charcoal">{t.descriptor}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setPreviewId(t.id)} className="btn btn-outline btn-sm">
                      <Eye size={14} aria-hidden="true" /> Preview
                    </button>
                    {onSelect ? (
                      <button type="button" onClick={() => onSelect(t.id)} className={`btn btn-sm ${selected ? "" : "btn-outline"}`} aria-pressed={selected}>
                        {selected && <Check size={14} aria-hidden="true" />}
                        {selected ? "Selected" : "Use This Design"}
                      </button>
                    ) : (
                      <Link href={`/create?template=${t.id}`} className="btn btn-sm">
                        Use This Design <ArrowRight size={14} className="arrow" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      {preview && (
        <TemplatePreviewModal
          template={preview}
          categories={categories}
          onClose={() => setPreviewId(null)}
          onUse={
            onSelect
              ? (id) => {
                  onSelect(id);
                  setPreviewId(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
