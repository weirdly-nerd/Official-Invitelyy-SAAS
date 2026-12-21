import type { Metadata } from "next";
import Link from "next/link";
import FAQAccordion from "@/components/marketing/FAQAccordion";
import { FAQS } from "@/lib/faq";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Questions & answers",
  description: "Answers about creating, sharing and editing digital wedding invitations with Invitelyy.",
  alternates: { canonical: `${siteUrl()}/faq` },
};

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <div className="paper">
      <section className="shell-narrow pb-28 pt-[150px]">
        <p className="eyebrow">FAQ</p>
        <h1 className="display mt-4 text-[clamp(36px,5vw,60px)] tracking-[-0.03em]">Questions, before the celebrations?</h1>
        <p className="lede mt-5 max-w-[520px]">
          Still wondering about something?{" "}
          <Link href="/contact" className="text-espresso underline underline-offset-4">
            Write to us
          </Link>
          .
        </p>
        <div className="mt-14">
          <FAQAccordion faqs={FAQS} />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </div>
  );
}
