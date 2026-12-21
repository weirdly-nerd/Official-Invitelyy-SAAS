import type { Metadata } from "next";
import TemplateExplorer from "@/components/marketing/TemplateExplorer";
import { BotanicalSprig } from "@/components/ui/Botanical";
import { getAllTemplates, getCategories } from "@/lib/invite/repository";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Wedding invitation designs",
  description:
    "Explore digital wedding invitation designs for every tradition — Indian, South Indian, Rajasthani, Muslim and Christian weddings, engagements and save the dates.",
  alternates: { canonical: `${siteUrl()}/templates` },
};

type Props = { searchParams: Promise<{ category?: string }> };

export default async function TemplatesPage({ searchParams }: Props) {
  const [{ category }, templates, categories] = await Promise.all([searchParams, getAllTemplates(), getCategories()]);
  const initial = category && categories.some((c) => c.slug === category) ? category : "all";

  return (
    <div className="paper relative overflow-hidden">
      <BotanicalSprig flip className="pointer-events-none absolute -right-10 top-20 hidden w-[220px] text-sage/50 lg:block" />
      <section className="shell pb-[clamp(100px,12vw,160px)] pt-[150px]">
        <p className="eyebrow">The collection · {templates.length} designs</p>
        <h1 className="display mt-4 max-w-[780px] text-[clamp(38px,5.2vw,66px)] tracking-[-0.03em]">Find the one that feels like you.</h1>
        <p className="lede mt-5 max-w-[560px]">
          From timeless traditions to contemporary celebrations, discover a design for your kind of love. Every design is a complete, scrolling invitation —
          preview it on a phone before you choose.
        </p>
        <div className="mt-14">
          <TemplateExplorer templates={templates} categories={categories} initialCategory={initial} syncUrl key={initial} />
        </div>
      </section>
    </div>
  );
}
