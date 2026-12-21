import Reveal from "@/components/ui/Reveal";
import { Ornament } from "@/components/invite/parts";
import EnvelopeReveal from "./EnvelopeReveal";
import type { TemplateConfig } from "@/lib/invite/types";

const PRINCIPLES = [
  ["01", "Personal by nature.", "Your names, your photographs, your rituals and your words — never a forwarded card with the blanks filled in."],
  ["02", "Beautiful by design.", "Every design is set with the care of printed stationery: real typography, quiet colour and room to breathe."],
  ["03", "Effortless to share.", "One link carries the whole celebration, from the haldi to the reception, straight into every family group."],
];

interface BrandStoryProps {
  template: TemplateConfig;
}

export default function BrandStory({ template }: BrandStoryProps) {
  return (
    <section aria-labelledby="story-title" className="section bg-cream">
      <div className="shell grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <EnvelopeReveal template={template} />

        <div>
          <Reveal>
            <p className="eyebrow">Our story</p>
            <h2 id="story-title" className="display mt-3.5 text-[clamp(32px,4vw,52px)]">
              Made for the moments that matter.
            </h2>
            <Ornament kind="botanical" className="mt-5 w-[150px]" style={{ ["--c-accent" as string]: "#A7AD98", color: "#A7AD98" }} />
            <p className="lede mt-5 max-w-[520px]">
              Every wedding has its own story. The people, the traditions, the little details, and the moments that make it yours. Your invitation should feel just as personal.
            </p>
          </Reveal>
          <ol className="mt-9 grid gap-0 border-t border-line">
            {PRINCIPLES.map(([n, title, body], i) => (
              <Reveal as="li" key={n} delay={i * 0.06} className="grid grid-cols-[44px_1fr] gap-4 border-b border-line py-5">
                <span className="font-sans text-[15px] font-semibold tabular-nums tracking-[-0.01em] text-gold">{n}</span>
                <div>
                  <h3 className="font-sans text-[19px] font-semibold leading-snug tracking-[-0.018em] text-espresso">{title}</h3>
                  <p className="mt-1 text-[15px] leading-[1.55] text-charcoal">{body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
