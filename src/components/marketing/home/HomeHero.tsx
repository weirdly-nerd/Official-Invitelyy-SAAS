"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import TemplateCover from "@/components/invite/TemplateCover";
import { BotanicalSprig } from "@/components/ui/Botanical";
import DraggableCardDeck from "@/components/ui/DraggableCardDeck";
import type { TemplateConfig } from "@/lib/invite/types";

interface HomeHeroProps {
  /** back-left, back-right, front */
  cards: [TemplateConfig, TemplateConfig, TemplateConfig];
}

export default function HomeHero({ cards }: HomeHeroProps) {
  const [left, right, front] = cards;
  // Front card sits on top (index 0), second peeks upper-left (index 1), third peeks upper-right (index 2).
  const deckItems = [front, left, right];

  return (
    <section aria-labelledby="hero-title" className="paper relative overflow-hidden pt-[108px] lg:pt-[128px]">
      <BotanicalSprig className="pointer-events-none absolute -left-12 bottom-4 hidden w-[200px] text-sage/60 xl:block" />
      <BotanicalSprig flip className="pointer-events-none absolute -right-14 bottom-0 hidden w-[260px] text-gold/50 lg:block" />

      <div className="shell relative grid items-center gap-12 pb-16 lg:grid-cols-[1.02fr_1fr] lg:gap-12 lg:pb-24">
        <div className="max-w-[580px]">
          <p className="eyebrow rise-in">Your story, beautifully invited</p>
          <h1 id="hero-title" className="display rise-in mt-5 text-[clamp(40px,5.4vw,68px)] leading-[1.05] tracking-[-0.03em]" style={{ ["--delay" as string]: ".08s" }}>
            Some moments deserve more than <em className="not-italic text-gold">an invitation.</em>
          </h1>
          <p className="lede rise-in mt-6 max-w-[470px]" style={{ ["--delay" as string]: ".16s" }}>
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

        <div className="rise-in" style={{ ["--delay" as string]: ".28s" }}>
          <DraggableCardDeck
            items={deckItems.map((t) => ({ id: t.id, label: t.name, template: t }))}
            caption="with love"
            renderCard={(item) => <TemplateCover template={item.template} />}
          />
        </div>
      </div>
    </section>
  );
}
