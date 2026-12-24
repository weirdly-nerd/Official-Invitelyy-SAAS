import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye } from "lucide-react";
import PhoneDemoFrame from "@/components/marketing/PhoneDemoFrame";
import TemplateCover from "@/components/invite/TemplateCover";
import { FONT_LABELS } from "@/lib/invite/fonts";
import { getAllTemplates, getCategories, getTemplate } from "@/lib/invite/repository";
import { siteUrl } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const template = await getTemplate(id);
  if (!template) return { title: "Design not found" };
  return {
    title: `${template.name} — digital wedding invitation`,
    description: template.description,
    alternates: { canonical: `${siteUrl()}/templates/${template.id}` },
  };
}

export default async function TemplateDetailPage({ params }: Props) {
  const { id } = await params;
  const [template, all, categories] = await Promise.all([getTemplate(id), getAllTemplates(), getCategories()]);
  if (!template || template.active === false) notFound();
  const catNames = template.categories.map((s) => categories.find((c) => c.slug === s)?.name ?? s);
  const idealFor = template.categories.flatMap((slug, i) => (slug === "interactive" ? [] : [catNames[i]]));
  const more = all.filter((t) => t.id !== template.id && t.categories.some((c) => template.categories.includes(c))).slice(0, 3);

  const facts = [
    ...(template.interactive
      ? [["Opens by", "Touch. Guests can also use a keyboard, or a button below the picture"]]
      : [
          ["Typography", `${FONT_LABELS[template.fonts.heading]} with ${FONT_LABELS[template.fonts.body]}`],
          ["Palette", "Adjustable — five presets or your own accent"],
        ]),
    ["Ideal for", idealFor.join(", ")],
    ["Sections", `${template.sections.length} — opening, schedule, venue, gallery, RSVP and more`],
  ];

  return (
    <div className="paper">
      <section className="shell grid gap-16 pb-24 pt-[140px] lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="max-w-[560px]">
          <Link href="/templates" className="inline-flex items-center gap-2 text-[13px] font-medium text-charcoal hover:text-espresso">
            <ArrowLeft size={14} aria-hidden="true" /> All designs
          </Link>
          <p className="eyebrow mt-10">{catNames[0]}</p>
          <h1 className="display mt-4 text-[clamp(48px,6.4vw,88px)]">{template.name}</h1>
          <p className="mt-3 font-serif text-[22px] italic text-gold">{template.descriptor}</p>
          <p className="lede mt-6">{template.description}</p>
          <dl className="mt-10 grid border-t border-line">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[120px_1fr] gap-4 border-b border-line py-4 text-[14.5px]">
                <dt className="text-charcoal">{k}</dt>
                <dd className="text-espresso">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={`/create?template=${template.id}`} className="btn">
              Use This Design <ArrowRight size={15} className="arrow" aria-hidden="true" />
            </Link>
            <Link href={`/preview/${template.id}`} className="btn btn-outline">
              <Eye size={15} aria-hidden="true" /> Full-screen preview
            </Link>
          </div>
        </div>
        <div className="mx-auto">
          <PhoneDemoFrame src={`/preview/${template.id}?embed=1`} title={`${template.name} sample invitation`} />
        </div>
      </section>

      {more.length > 0 && (
        <section className="border-t border-line bg-cream py-24">
          <div className="shell">
            <h2 className="display text-[40px]">You may also love</h2>
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((t) => (
                <li key={t.id}>
                  <Link href={`/templates/${t.id}`} className="group block">
                    <div className="stationery overflow-hidden rounded-[6px] transition-transform duration-500 group-hover:-translate-y-1">
                      <TemplateCover template={t} />
                    </div>
                    <p className="display mt-4 text-[24px]">{t.name}</p>
                    <p className="text-[13.5px] text-charcoal">{t.descriptor}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
