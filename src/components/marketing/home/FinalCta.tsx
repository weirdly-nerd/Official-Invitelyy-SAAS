import Link from "next/link";
import { ArrowRight } from "lucide-react";
import TemplateCover from "@/components/invite/TemplateCover";
import { BotanicalBloom, BotanicalSprig } from "@/components/ui/Botanical";
import Reveal from "@/components/ui/Reveal";
import type { TemplateConfig } from "@/lib/invite/types";

export default function FinalCta({ template }: { template: TemplateConfig }) {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden bg-[#2C2320] py-[clamp(90px,12vw,160px)] text-ivory">
      <BotanicalSprig className="pointer-events-none absolute -left-8 bottom-0 w-[220px] text-gold/40" />
      <BotanicalBloom className="pointer-events-none absolute right-[6%] top-10 hidden w-[90px] text-gold/40 lg:block" />
      <div className="shell relative grid items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <p className="eyebrow text-champagne">Begin</p>
          <h2 id="cta-title" className="display mt-4 text-[clamp(36px,4.8vw,64px)] tracking-[-0.03em]">
            Your story deserves a beautiful beginning.
          </h2>
          <p className="mt-5 max-w-[460px] text-[17px] leading-[1.55] tracking-[-0.01em] text-champagne/80">
            Create something meaningful. Share something beautiful. Celebrate together.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <Link href="/create" className="btn btn-light">
              Create Your Invitation <ArrowRight size={15} className="arrow" aria-hidden="true" />
            </Link>
            <p className="font-sans text-[14px] font-medium tracking-[-0.01em] text-champagne/85">Your invitation. Your story. Your way.</p>
          </div>
        </Reveal>
        <Reveal delay={0.12} className="relative mx-auto w-full max-w-[400px]">
          <div className="absolute inset-0 -rotate-[5deg] rounded-[4px] bg-[#3e322d]" aria-hidden="true" />
          <div className="relative rotate-[2deg] overflow-hidden rounded-[4px] shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)]">
            <TemplateCover template={template} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
