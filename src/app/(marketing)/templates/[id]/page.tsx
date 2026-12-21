import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { templates, getTemplateById } from "@/lib/templates";
import TemplatePhonePreview from "@/components/marketing/TemplatePhonePreview";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return templates.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const template = getTemplateById(id);
  if (!template) return {};
  return {
    title: template.name,
    description: template.description,
  };
}

export default async function TemplateDetailPage({ params }: Props) {
  const { id } = await params;
  const template = getTemplateById(id);
  if (!template) notFound();

  const moreDesigns = templates.filter((t) => t.id !== template.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <span className="font-jost text-[11px] uppercase tracking-[0.2em] text-maroon/80">
            Live Preview
          </span>
          <h1 className="mt-3 font-marcellus text-4xl text-ink sm:text-5xl">{template.name}</h1>
          <p className="mt-1.5 font-jost text-[12px] uppercase tracking-[0.14em] text-ink/40">
            Wedding Invitation Template
          </p>

          <p className="mt-6 font-jost text-[14.5px] leading-[1.7] text-ink/70">
            {template.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {template.features.map((feature) => (
              <span
                key={feature}
                className="rounded-[7px] border border-ink/10 bg-[#FAF4EE] px-3 py-2 font-jost text-[12px] text-ink/70"
              >
                ✓ {feature}
              </span>
            ))}
          </div>

          <div className="mt-7 font-jost text-2xl text-ink">
            ₹{template.price}{" "}
            <span className="text-[13px] font-normal text-ink/50">one-time</span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/register?template=${template.id}`}
              className="iv-btn iv-btn-fill px-5 py-3 text-[13px]"
            >
              <span>Use this template</span>
              <span className="iv-arw relative z-[2]">→</span>
            </Link>
            {template.previewUrl && (
              <a
                href={template.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="iv-btn iv-btn-ghost px-5 py-3 text-[13px]"
              >
                <span>Open full screen</span>
              </a>
            )}
          </div>

          <Link
            href="/templates"
            className="mt-7 inline-block font-jost text-[12.5px] text-maroon hover:underline"
          >
            ← All templates
          </Link>

          <p className="mt-6 font-jost text-[11.5px] leading-[1.8] text-ink/40">
            More designs:{" "}
            {moreDesigns.map((t, i) => (
              <span key={t.id}>
                <Link href={`/templates/${t.id}`} className="hover:text-maroon hover:underline">
                  {t.name}
                </Link>
                {i < moreDesigns.length - 1 ? " · " : ""}
              </span>
            ))}
          </p>

          <p className="mt-6 font-jost text-[12px] text-ink/40">
            Scroll inside the phone to explore the full invitation, exactly as your guests will see it.
          </p>
        </div>

        <TemplatePhonePreview previewUrl={template.previewUrl} templateName={template.name} />
      </div>
    </div>
  );
}
