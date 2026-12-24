import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import InteractiveInvitation from "@/components/invite/InteractiveInvitation";
import InvitationRenderer from "@/components/invite/InvitationRenderer";
import { getTemplate } from "@/lib/invite/repository";
import { sampleContentFor } from "@/lib/invite/sample";
import type { TemplateConfig } from "@/lib/invite/types";

type Props = { params: Promise<{ templateId: string }>; searchParams: Promise<{ embed?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { templateId } = await params;
  const template = await getTemplate(templateId);
  return {
    title: template ? `${template.name} — live preview` : "Preview",
    robots: { index: false, follow: true },
  };
}

/** Interactive designs come with a sample couple of their own. */
function Sample({ template, viewportHeight }: { template: TemplateConfig; viewportHeight?: string }) {
  if (template.interactive) return <InteractiveInvitation design={template.interactive} background={template.colors.background} viewportHeight={viewportHeight} />;
  return <InvitationRenderer template={template} content={sampleContentFor(template.id)} preview viewportHeight={viewportHeight} />;
}

/** Full-page sample invitation for a template, opened from the gallery. */
export default async function TemplatePreviewPage({ params, searchParams }: Props) {
  const { templateId } = await params;
  const { embed } = await searchParams;
  const template = await getTemplate(templateId);
  if (!template || template.active === false) notFound();
  if (embed === "1") return <Sample template={template} />;

  return (
    <main className="relative">
      <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 border-b border-line bg-ivory/95 px-4 py-2.5 font-sans text-espresso sm:px-6">
        <Link href="/templates" className="inline-flex items-center gap-2 text-[13px] font-semibold hover:underline">
          <ArrowLeft size={15} aria-hidden="true" /> All designs
        </Link>
        <p className="hidden text-[12px] uppercase tracking-[0.22em] text-charcoal sm:block">Sample invitation · {template.name}</p>
        <Link href={`/create?template=${template.id}`} className="btn btn-sm">
          Use this design <ArrowRight size={14} className="arrow" aria-hidden="true" />
        </Link>
      </div>
      <div className="pt-[57px]">
        <Sample template={template} viewportHeight="calc(100svh - 57px)" />
      </div>
    </main>
  );
}
