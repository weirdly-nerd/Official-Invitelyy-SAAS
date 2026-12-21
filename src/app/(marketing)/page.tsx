import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import FAQAccordion from "@/components/marketing/FAQAccordion";
import TemplateExplorer from "@/components/marketing/TemplateExplorer";
import BrandStory from "@/components/marketing/home/BrandStory";
import Categories from "@/components/marketing/home/Categories";
import Features from "@/components/marketing/home/Features";
import FinalCta from "@/components/marketing/home/FinalCta";
import HomeHero from "@/components/marketing/home/HomeHero";
import HowItWorks from "@/components/marketing/home/HowItWorks";
import LivePreview from "@/components/marketing/home/LivePreview";
import PersonalizationShowcase from "@/components/marketing/home/PersonalizationShowcase";
import Testimonials, { PLACEHOLDER_TESTIMONIALS } from "@/components/marketing/home/Testimonials";
import Reveal from "@/components/ui/Reveal";
import { FAQS } from "@/lib/faq";
import { getAllTemplates, getCategories, getPublishedTestimonials, getSettings } from "@/lib/invite/repository";
import { siteUrl } from "@/lib/site";

/** Admin changes to designs, testimonials and pricing appear within five minutes. */
export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: siteUrl() },
};

export default async function HomePage() {
  const [templates, categories, testimonials, settings] = await Promise.all([getAllTemplates(), getCategories(), getPublishedTestimonials(), getSettings()]);
  const pick = (id: string) => templates.find((t) => t.id === id) ?? templates[0];
  const usePlaceholders = testimonials.length === 0 && settings.showPlaceholderTestimonials;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <HomeHero cards={[pick("garden-of-forever"), pick("the-royal-invitation"), pick("the-ivory-affair")]} />
      <BrandStory template={pick("the-ivory-affair")} />
      <HowItWorks templates={templates} />

      <section id="templates" aria-labelledby="gallery-title" className="section scroll-mt-20 bg-ivory">
        <div className="shell">
          <Reveal className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="eyebrow">The collection</p>
              <h2 id="gallery-title" className="display mt-3.5 text-[clamp(32px,4vw,52px)]">
                Find the one that feels like you.
              </h2>
              <p className="lede mt-4 max-w-[560px]">From timeless traditions to contemporary celebrations, discover a design for your kind of love.</p>
            </div>
            <Link href="/templates" className="btn btn-outline self-start lg:self-end">
              View All Templates <ArrowRight size={15} className="arrow" aria-hidden="true" />
            </Link>
          </Reveal>
          <div className="mt-10">
            <TemplateExplorer templates={templates} categories={categories} limit={6} />
          </div>
          <div className="mt-14 text-center">
            <Link href="/templates" className="btn">
              View All Templates <ArrowRight size={15} className="arrow" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <Categories categories={categories} templates={templates} />
      <PersonalizationShowcase template={pick("the-ivory-affair")} />
      <LivePreview />
      <Features />
      <Testimonials items={usePlaceholders ? PLACEHOLDER_TESTIMONIALS : testimonials} isPlaceholder={usePlaceholders} />

      <section id="faq" aria-labelledby="faq-title" className="section scroll-mt-20 bg-cream">
        <div className="shell grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">FAQ</p>
            <h2 id="faq-title" className="display mt-3.5 text-[clamp(32px,4vw,48px)]">
              Questions, before the celebrations?
            </h2>
            <p className="lede mt-5 max-w-[380px]">
              Something we haven&apos;t answered?{" "}
              <Link href="/contact" className="text-espresso underline underline-offset-4">
                Write to us
              </Link>{" "}
              — a real person replies within a day.
            </p>
          </Reveal>
          <FAQAccordion faqs={FAQS} />
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      </section>

      <FinalCta template={pick("the-sacred-union")} />
    </>
  );
}
