import Link from "next/link";
import { ArrowRight } from "lucide-react";
import TemplateCover from "@/components/invite/TemplateCover";
import { BotanicalSprig } from "@/components/ui/Botanical";
import type { TemplateConfig } from "@/lib/invite/types";

interface HomeHeroProps {
  /** back-left, back-right, front */
  cards: [TemplateConfig, TemplateConfig, TemplateConfig];
}

export default function HomeHero({ cards }: HomeHeroProps) {
  const [left, right, front] = cards;
  return (
    <section aria-labelledby="hero-title" className="paper relative overflow-hidden pt-[120px] lg:pt-[140px]">
      <BotanicalSprig className="pointer-events-none absolute -left-12 bottom-4 hidden w-[200px] text-sage/60 xl:block" />
      <BotanicalSprig flip className="pointer-events-none absolute -right-14 bottom-0 hidden w-[260px] text-gold/50 lg:block" />

      <div className="shell relative grid items-center gap-16 pb-24 lg:grid-cols-[1.02fr_1fr] lg:gap-10 lg:pb-32">
        <div className="max-w-[580px]">
          <p className="eyebrow rise-in">Your story, beautifully invited</p>
          <h1 id="hero-title" className="display rise-in mt-6 text-[clamp(50px,7.4vw,98px)]" style={{ ["--delay" as string]: ".08s" }}>
            Some moments deserve more than <em className="text-gold">an invitation.</em>
          </h1>
          <p className="lede rise-in mt-7 max-w-[470px]" style={{ ["--delay" as string]: ".16s" }}>
            Create a wedding invitation that feels like you. Choose a beautiful design, make it yours, and share your special day with everyone you love.
          </p>
          <div className="rise-in mt-10 flex flex-wrap gap-3" style={{ ["--delay" as string]: ".24s" }}>
            <Link href="/create" className="btn">
              Create Your Invitation <ArrowRight size={15} className="arrow" aria-hidden="true" />
            </Link>
            <Link href="/templates" className="btn btn-outline">
              Explore Designs
            </Link>
          </div>
          <p className="rise-in mt-8 text-[13px] tracking-[0.02em] text-charcoal" style={{ ["--delay" as string]: ".32s" }}>
            No design skills needed <span className="mx-2 text-gold">·</span> Beautifully personal <span className="mx-2 text-gold">·</span> Easy to share
          </p>
        </div>

        {/* Stationery composition: three real template covers, layered like cards on a desk */}
        <div className="relative mx-auto h-[clamp(440px,62vw,640px)] w-full max-w-[560px]" aria-label="Three invitation designs: sample invitations">
          <div className="absolute left-[8%] top-[10%] h-[78%] w-[62%] rotate-[-4deg] rounded-[4px] bg-champagne/70" aria-hidden="true" />
          <div
            className="rise-in stationery absolute left-0 top-[6%] w-[48%] overflow-hidden rounded-[4px]"
            style={{ ["--rot" as string]: "-7deg", ["--delay" as string]: ".3s" }}
          >
            <TemplateCover template={left} />
          </div>
          <div
            className="rise-in stationery absolute right-0 top-0 w-[48%] overflow-hidden rounded-[4px]"
            style={{ ["--rot" as string]: "6deg", ["--delay" as string]: ".42s" }}
          >
            <TemplateCover template={right} />
          </div>
          <div
            className="rise-in stationery absolute bottom-0 left-[22%] w-[56%] overflow-hidden rounded-[4px]"
            style={{ ["--rot" as string]: "-1deg", ["--delay" as string]: ".54s", boxShadow: "0 2px 2px rgba(53,43,39,.06), 0 30px 60px -24px rgba(53,43,39,.45)" }}
          >
            <TemplateCover template={front} />
          </div>
          <p className="absolute -bottom-9 right-2 font-script text-[30px] text-gold" aria-hidden="true">
            with love
          </p>
        </div>
      </div>
    </section>
  );
}
