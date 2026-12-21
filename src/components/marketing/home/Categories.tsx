"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, Search, Sparkles, X } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import type { CategoryDef } from "@/lib/invite/catalog";
import type { TemplateConfig } from "@/lib/invite/types";

const DOODLE_SYNC: Record<string, { ritual: string; keywords: string; x: number; y: number }> = {
  indian: { ritual: "Haldi · Mehendi · Wedding", keywords: "haldi mehendi wedding mandap pheras", x: 50, y: 45 },
  traditional: { ritual: "Wedding Mandap & Pheras", keywords: "mandap pheras traditional hindu", x: 75, y: 46 },
  "south-indian": { ritual: "Pellikuthuru & Garlands", keywords: "pellikuthuru muhurtham south indian", x: 13, y: 44 },
  rajasthani: { ritual: "Baraat & Udaipur Palace", keywords: "baraat udaipur palace rajasthani jharokha", x: 28, y: 49 },
  royal: { ritual: "Royal Baraat Procession", keywords: "baraat royal palace horse", x: 27, y: 48 },
  engagement: { ritual: "Floral Arch Engagement & Roka", keywords: "engagement roka ring", x: 86, y: 20 },
  "save-the-date": { ritual: "Wax-Sealed Save the Date", keywords: "save the date envelope letter", x: 31, y: 74 },
  floral: { ritual: "Garlands, Arch & Lotuses", keywords: "floral lotus marigold garland", x: 50, y: 48 },
  destination: { ritual: "Udaipur Palace & Getaway Car", keywords: "destination udaipur palace car", x: 90, y: 48 },
  contemporary: { ritual: "Sangeet & Reception", keywords: "sangeet reception modern dance", x: 65, y: 18 },
  muslim: { ritual: "Nikah & Evening Reception", keywords: "muslim nikah walima reception", x: 68, y: 76 },
  christian: { ritual: "Floral Arch & Reception", keywords: "christian church arch reception", x: 86, y: 22 },
  minimalist: { ritual: "Timeless Keepsake Card", keywords: "minimalist simple clean card", x: 31, y: 74 },
};

interface CategoriesProps {
  categories: CategoryDef[];
  templates: TemplateConfig[];
}

export default function Categories({ categories, templates }: CategoriesProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const barRef = useRef<HTMLDivElement>(null);

  const withCounts = useMemo(
    () =>
      categories
        .map((c) => ({ ...c, count: templates.filter((t) => t.categories.includes(c.slug)).length }))
        .filter((c) => c.count > 0),
    [categories, templates]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return withCounts;
    return withCounts.filter((c) => {
      const sync = DOODLE_SYNC[c.slug];
      return (
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (sync?.ritual.toLowerCase().includes(q) ?? false) ||
        (sync?.keywords.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, withCounts]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const activeCategory = withCounts.find((c) => c.slug === selectedSlug);
  const previewSlug = hoveredSlug ?? (selectedSlug !== "all" ? selectedSlug : filtered.length === 1 ? filtered[0].slug : null);
  const synced = previewSlug ? DOODLE_SYNC[previewSlug] : null;

  const navigateTo = (slug: string) => {
    setOpen(false);
    if (slug === "all") router.push("/templates");
    else router.push(`/templates?category=${encodeURIComponent(slug)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSlug !== "all") {
      navigateTo(selectedSlug);
      return;
    }
    if (filtered.length > 0 && query.trim()) {
      navigateTo(filtered[0].slug);
      return;
    }
    navigateTo("all");
  };

  return (
    <section aria-labelledby="categories-title" className="section bg-ivory text-espresso">
      <div className="shell">
        <Reveal className="grid gap-4 pb-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="eyebrow text-[#9E3B2E]">Template categories</p>
            <h2 id="categories-title" className="display mt-3 text-[clamp(30px,3.8vw,48px)]">
              Every tradition, every kind of celebration.
            </h2>
          </div>
          <p className="max-w-[420px] text-[15px] leading-relaxed text-charcoal">
            Browse by ceremony, culture or mood — search a ritual or pick a category below to explore matching invitations.
          </p>
        </Reveal>

        {/* Full-bleed doodle frame with glassmorphism search + dropdown bar at the bottom */}
        <div className="relative overflow-visible rounded-[22px] border border-[#CBB389] bg-[#F7EEDB] shadow-[var(--shadow-paper)]">
          <div className="relative min-h-[360px] w-full overflow-hidden rounded-[21px] sm:aspect-[1672/941] sm:min-h-0">
            <Image
              src="/image/categories-doodle.webp"
              alt="Hand-drawn wedding ceremonies illustration showing Haldi, Mehendi, Sangeet, Engagement, Pellikuthuru, Baraat, Wedding, Roka, Save the Date, and Reception"
              fill
              sizes="(max-width: 1280px) 95vw, 1240px"
              className="pointer-events-none object-cover object-center transition-transform duration-700 ease-out"
              style={{ transform: synced ? "scale(1.015)" : "scale(1)" }}
            />

            {/* Subtle bottom gradient only behind the bar area so the artwork stays crystal clear */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                background: synced
                  ? `radial-gradient(circle 220px at ${synced.x}% ${synced.y}%, rgba(255,250,238,0) 0%, rgba(247,237,216,0.28) 70%, rgba(245,233,208,0.44) 100%)`
                  : "linear-gradient(180deg, rgba(250,242,223,0) 62%, rgba(53,43,39,0.22) 100%)",
              }}
            />

            {/* Synced ritual pin when selecting or hovering a category */}
            {synced && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-10 hidden -translate-x-1/2 -translate-y-1/2 sm:block"
                style={{ left: `${synced.x}%`, top: `${synced.y}%` }}
              >
                <span className="relative flex h-11 w-11 items-center justify-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#9E3B2E]/25" />
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-[#FFF9EC] bg-[#9E3B2E] shadow-md" />
                </span>
                <span className="mt-1 block whitespace-nowrap rounded-full border border-[#9E3B2E]/40 bg-[#FFF9EC]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#2C1F1B] shadow-md">
                  {synced.ritual}
                </span>
              </div>
            )}
          </div>

          {/* Glassmorphism Search + Category Dropdown Bar anchored at the bottom of the section */}
          <div ref={barRef} className="absolute inset-x-0 bottom-0 z-30 p-3 sm:p-5 lg:p-6">
            {/* Upward-opening frosted-glass category dropdown */}
            {open && (
              <div
                role="listbox"
                aria-label="Template categories"
                className="mx-auto mb-2.5 max-w-[780px] overflow-hidden rounded-[18px] border border-white/70 bg-white/58 shadow-[0_24px_60px_-12px_rgba(36,24,18,0.38),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-2xl backdrop-saturate-150"
              >
                <div className="flex items-center justify-between border-b border-white/45 bg-white/25 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5B3E2B]">
                  <span>{query.trim() ? `Matching categories (${filtered.length})` : `All categories (${withCounts.length})`}</span>
                  <span className="inline-flex items-center gap-1 text-[#8F2F24]">
                    <Sparkles size={11} aria-hidden="true" /> Select to filter
                  </span>
                </div>

                <ul className="max-h-[240px] divide-y divide-white/35 overflow-y-auto p-1.5 sm:max-h-[260px]">
                  <li>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selectedSlug === "all"}
                      onMouseEnter={() => setHoveredSlug(null)}
                      onClick={() => {
                        setSelectedSlug("all");
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-[11px] px-3 py-2 text-left transition-all ${
                        selectedSlug === "all"
                          ? "bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
                          : "hover:bg-white/45"
                      }`}
                    >
                      <div>
                        <p className="font-sans text-[16px] font-semibold leading-tight tracking-[-0.015em] text-[#1F1512]">All Categories</p>
                        <p className="mt-0.5 text-[12px] text-[#4E3B33]">Browse all {templates.length} invitation designs</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-semibold tabular-nums text-[#6F4F32]">{String(templates.length).padStart(2, "0")}</span>
                        {selectedSlug === "all" && <Check size={14} className="text-[#8F2F24]" aria-hidden="true" />}
                      </div>
                    </button>
                  </li>

                  {filtered.length === 0 ? (
                    <li className="px-3 py-5 text-center text-[13px] text-[#4E3B33]">
                      No categories match &ldquo;{query}&rdquo; — try Haldi, Royal, Floral, or Engagement.
                    </li>
                  ) : (
                    filtered.map((c) => {
                      const sync = DOODLE_SYNC[c.slug];
                      const selected = selectedSlug === c.slug;
                      return (
                        <li key={c.slug}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onMouseEnter={() => setHoveredSlug(c.slug)}
                            onMouseLeave={() => setHoveredSlug((cur) => (cur === c.slug ? null : cur))}
                            onClick={() => {
                              setSelectedSlug(c.slug);
                              navigateTo(c.slug);
                            }}
                            className={`flex w-full items-center justify-between gap-3 rounded-[11px] px-3 py-2 text-left transition-all ${
                              selected
                                ? "bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
                                : "hover:bg-white/45"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="truncate font-sans text-[16px] font-semibold leading-tight tracking-[-0.015em] text-[#1F1512]">{c.name}</p>
                              {sync && (
                                <p className="mt-0.5 truncate text-[11px] font-medium uppercase tracking-[0.06em] text-[#7A522C]">
                                  {sync.ritual}
                                </p>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="text-[12px] font-semibold tabular-nums text-[#6F4F32]">{String(c.count).padStart(2, "0")}</span>
                              {selected && <Check size={14} className="text-[#8F2F24]" aria-hidden="true" />}
                            </div>
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="mx-auto flex max-w-[780px] flex-col gap-2 rounded-[18px] border border-white/70 bg-white/45 p-2 shadow-[0_18px_42px_-12px_rgba(36,24,18,0.34),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl backdrop-saturate-150 sm:flex-row sm:items-center sm:gap-1.5 sm:rounded-full sm:p-1.5 sm:pl-4"
            >
              {/* Search input */}
              <div className="flex min-w-0 flex-1 items-center gap-2 px-2 sm:px-0">
                <Search size={16} className="shrink-0 text-[#8F2F24]" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (!open) setOpen(true);
                  }}
                  onFocus={() => setOpen(true)}
                  placeholder="Search ritual or category (Haldi, Royal, Floral…)"
                  aria-label="Search template categories or wedding rituals"
                  className="w-full min-w-0 bg-transparent py-1.5 text-[13.5px] font-medium text-[#1F1512] placeholder:text-[#4E3B33]/80 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="rounded-full p-1 text-[#4E3B33] transition hover:bg-white/60 hover:text-[#1F1512]"
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                )}
              </div>

              <span className="hidden h-6 w-px shrink-0 bg-white/55 sm:block" aria-hidden="true" />

              {/* Category dropdown toggle */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={open}
                  onClick={() => setOpen((v) => !v)}
                  className="flex flex-1 items-center justify-between gap-2 rounded-full border border-white/75 bg-white/55 px-3.5 py-2 text-[13px] font-semibold text-[#1F1512] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-md transition hover:bg-white/75 sm:w-[215px] sm:flex-initial"
                >
                  <span className="truncate">
                    {activeCategory ? `${activeCategory.name} (${activeCategory.count})` : `All Categories (${withCounts.length})`}
                  </span>
                  <ChevronDown
                    size={15}
                    className={`shrink-0 text-[#6F4F32] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#241713]/90 px-4 py-2 text-[13px] font-semibold text-[#FAF2E3] shadow-sm backdrop-blur-md transition hover:bg-[#1A100D]"
                >
                  <span>Explore</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
