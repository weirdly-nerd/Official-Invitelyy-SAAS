import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import type { CategoryDef } from "@/lib/invite/catalog";
import type { TemplateConfig } from "@/lib/invite/types";

const BLURBS: Record<string, string> = {
  traditional: "Rituals, blessings and gold-edged ceremony",
  minimalist: "Quiet type and a great deal of air",
  floral: "Peonies, olive leaves and soft paper",
  royal: "Palace evenings and gilded monograms",
  contemporary: "Editorial layouts with a modern hand",
  destination: "Weekend itineraries for faraway vows",
  indian: "From haldi to vidaai, in one place",
  "south-indian": "Muhurtham, temple arches and teak",
  rajasthani: "Jharokhas, lakes and dusk-lit courtyards",
  muslim: "Nikah, walima and graceful florals",
  christian: "Church services and garden receptions",
  engagement: "Rings, families and a first toast",
  "save-the-date": "A first, simple hello to your guests",
};

interface CategoriesProps {
  categories: CategoryDef[];
  templates: TemplateConfig[];
}

export default function Categories({ categories, templates }: CategoriesProps) {
  const withCounts = categories
    .map((c) => ({ ...c, count: templates.filter((t) => t.categories.includes(c.slug)).length }))
    .filter((c) => c.count > 0);

  return (
    <section aria-labelledby="categories-title" className="section bg-espresso text-ivory">
      <div className="shell">
        <Reveal className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="eyebrow text-champagne">Template categories</p>
            <h2 id="categories-title" className="display mt-5 text-[clamp(40px,5vw,64px)]">
              Every tradition, every kind of celebration.
            </h2>
          </div>
          <p className="max-w-[440px] text-[15.5px] leading-relaxed text-champagne/80 lg:justify-self-end">
            Browse by ceremony, culture or mood. Each collection is set for the rituals it celebrates, not simply recoloured.
          </p>
        </Reveal>
        <ul className="mt-14 grid border-t border-white/12 sm:grid-cols-2 lg:grid-cols-3">
          {withCounts.map((c, i) => (
            <Reveal as="li" key={c.slug} delay={(i % 3) * 0.06} className="border-b border-white/12 sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r">
              <Link href={`/templates?category=${c.slug}`} className="group flex h-full items-start justify-between gap-6 px-1 py-7 transition-colors hover:bg-white/[.04] sm:px-6">
                <div>
                  <p className="font-serif text-[27px] leading-tight transition-colors group-hover:text-champagne">{c.name}</p>
                  <p className="mt-2 text-[13.5px] text-champagne/65">{BLURBS[c.slug] ?? `${c.count} designs`}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-3">
                  <span className="text-[11px] tracking-[0.2em] text-champagne/55">{String(c.count).padStart(2, "0")}</span>
                  <ArrowUpRight size={18} className="text-gold transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
