import Link from "next/link";
import { Link2, Type, Upload } from "lucide-react";
import TemplateCover from "@/components/invite/TemplateCover";
import Reveal from "@/components/ui/Reveal";
import type { TemplateConfig } from "@/lib/invite/types";

function GalleryMock({ templates }: { templates: TemplateConfig[] }) {
  return (
    <div className="grid grid-cols-3 gap-2.5 p-6">
      {templates.slice(0, 6).map((t, i) => (
        <div key={t.id} className={`overflow-hidden rounded-[3px] shadow-[var(--shadow-soft)] ${i === 1 ? "ring-2 ring-espresso ring-offset-2 ring-offset-beige" : ""}`}>
          <TemplateCover template={t} />
        </div>
      ))}
    </div>
  );
}

function EditorMock({ template }: { template: TemplateConfig }) {
  return (
    <div className="grid grid-cols-[1.1fr_1fr] gap-4 p-6">
      <div className="grid content-start gap-2.5 rounded-[10px] bg-cream p-3.5 text-[10.5px] shadow-[var(--shadow-soft)]">
        <p className="font-semibold uppercase tracking-[0.16em] text-gold">Your details</p>
        {[
          ["Partner one", "Ananya"],
          ["Partner two", "Kabir"],
          ["Date", "28 Nov 2026"],
        ].map(([l, v]) => (
          <div key={l}>
            <p className="text-charcoal/70">{l}</p>
            <p className="mt-0.5 rounded-[5px] border border-line bg-ivory px-2 py-1.5 text-espresso">{v}</p>
          </div>
        ))}
        <p className="mt-1 flex items-center gap-1.5 rounded-[5px] border border-dashed border-gold/60 px-2 py-1.5 text-charcoal">
          <Upload size={11} aria-hidden="true" /> Couple photograph
        </p>
        <div className="flex items-center gap-1.5">
          <Type size={11} className="text-charcoal" aria-hidden="true" />
          {["#B07F78", "#6F7A64", "#B49A70", "#352B27"].map((c, i) => (
            <span key={c} className={`h-4 w-4 rounded-full ${i === 0 ? "ring-1 ring-espresso ring-offset-1" : ""}`} style={{ background: c }} />
          ))}
        </div>
      </div>
      <div className="overflow-hidden rounded-[3px] shadow-[var(--shadow-soft)]">
        <TemplateCover template={template} />
      </div>
    </div>
  );
}

function ShareMock({ template }: { template: TemplateConfig }) {
  return (
    <div className="relative flex justify-center p-6 pb-0">
      <div className="w-[58%] overflow-hidden rounded-t-[22px] border-[6px] border-b-0 border-[#241C19] bg-[#241C19]">
        <TemplateCover template={template} />
      </div>
      <p className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-cream px-3.5 py-2 text-[11px] font-medium text-espresso shadow-[var(--shadow-paper)]">
        <Link2 size={12} className="text-gold" aria-hidden="true" /> invitelyy.com/invite/riya-and-aryan
      </p>
    </div>
  );
}

interface HowItWorksProps {
  templates: TemplateConfig[];
}

export default function HowItWorks({ templates }: HowItWorksProps) {
  const pick = (id: string) => templates.find((t) => t.id === id) ?? templates[0];
  const steps = [
    {
      n: "01",
      title: "Find Your Design",
      body: "Explore a collection of thoughtfully designed wedding invitations and choose the one that speaks to you.",
      visual: <GalleryMock templates={templates} />,
      tone: "bg-beige",
    },
    {
      n: "02",
      title: "Make It Yours",
      body: "Add your photographs, names, wedding details, and personal touches.",
      visual: <EditorMock template={pick("petals-and-promises")} />,
      tone: "bg-champagne/60",
    },
    {
      n: "03",
      title: "Share Your Story",
      body: "Publish your invitation and share its unique link with friends and family.",
      visual: <ShareMock template={pick("sunset-in-udaipur")} />,
      tone: "bg-[#E4E6DC]",
    },
  ];

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="section paper scroll-mt-20">
      <div className="shell">
        <Reveal className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 id="how-title" className="display mt-3.5 max-w-[680px] text-[clamp(32px,4vw,52px)]">
              Three little steps. One beautiful invitation.
            </h2>
          </div>
          <Link href="/create" className="btn btn-outline self-start lg:self-end">
            Start with step one
          </Link>
        </Reveal>

        <ol className="mt-12 grid gap-6 lg:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.08}>
              <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-cream transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-paper)]">
                <div className={`${s.tone} overflow-hidden border-b border-line/60`}>
                  <div className="transition-transform duration-500 ease-out group-hover:scale-[1.018]">{s.visual}</div>
                </div>
                <div className="flex-1 p-6 sm:p-7">
                  <p className="font-sans text-[13px] font-semibold tabular-nums tracking-[0.06em] text-gold">{s.n}</p>
                  <h3 className="display mt-2 text-[22px] tracking-[-0.02em]">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.55] text-charcoal">{s.body}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
