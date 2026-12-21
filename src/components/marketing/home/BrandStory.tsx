import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import { Ornament } from "@/components/invite/parts";

const PRINCIPLES = [
  ["01", "Personal by nature.", "Your names, your photographs, your rituals and your words — never a forwarded card with the blanks filled in."],
  ["02", "Beautiful by design.", "Every design is set with the care of printed stationery: real typography, quiet colour and room to breathe."],
  ["03", "Effortless to share.", "One link carries the whole celebration, from the haldi to the reception, straight into every family group."],
];

export default function BrandStory() {
  return (
    <section aria-labelledby="story-title" className="section bg-cream">
      <div className="shell grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-24">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[3px]">
            <Image
              src="/image/wedding-field.webp"
              alt="A bride and groom standing beneath a tree in a field at golden hour"
              fill
              sizes="(max-width: 1024px) 92vw, 560px"
              className="photo-warm object-cover object-[50%_60%]"
            />
          </div>
          <p className="absolute -bottom-6 right-6 rounded-full bg-ivory px-5 py-2.5 font-serif text-[17px] italic text-espresso shadow-[var(--shadow-soft)]">
            Riya &amp; Aryan, Udaipur
          </p>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow">Our story</p>
            <h2 id="story-title" className="display mt-5 text-[clamp(42px,5.4vw,72px)]">
              Made for the moments that matter.
            </h2>
            <Ornament kind="botanical" className="mt-7 w-[170px]" style={{ ["--c-accent" as string]: "#A7AD98", color: "#A7AD98" }} />
            <p className="lede mt-7 max-w-[520px]">
              Every wedding has its own story. The people, the traditions, the little details, and the moments that make it yours. Your invitation should feel just as personal.
            </p>
          </Reveal>
          <ol className="mt-12 grid gap-0 border-t border-line">
            {PRINCIPLES.map(([n, title, body], i) => (
              <Reveal as="li" key={n} delay={i * 0.08} className="grid grid-cols-[56px_1fr] gap-4 border-b border-line py-6">
                <span className="font-serif text-[22px] text-gold">{n}</span>
                <div>
                  <h3 className="font-serif text-[24px] leading-tight">{title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-charcoal">{body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
