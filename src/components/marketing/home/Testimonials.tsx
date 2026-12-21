import { Star } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

export interface TestimonialItem {
  name: string;
  detail: string;
  quote: string;
}

/**
 * Sample copy from the brief, shown only until real reviews are published
 * from the admin console. Every card is visibly labelled as a placeholder.
 */
export const PLACEHOLDER_TESTIMONIALS: TestimonialItem[] = [
  {
    name: "Sample couple",
    detail: "Placeholder · wedding in Jaipur",
    quote: "We wanted something that felt personal, not like another forwarded wedding card. Creating ours was surprisingly simple.",
  },
  {
    name: "Sample couple",
    detail: "Placeholder · wedding in Kochi",
    quote: "Everyone loved the invitation. The event schedule and location links made everything easier for our guests.",
  },
  {
    name: "Sample couple",
    detail: "Placeholder · wedding in Goa",
    quote: "It felt like having our own little wedding website. Beautiful, simple, and exactly what we wanted.",
  },
];

interface TestimonialsProps {
  items: TestimonialItem[];
  isPlaceholder: boolean;
}

const TONES = ["bg-beige", "bg-[#E9EBE2]", "bg-[#F3E9E6]"];

export default function Testimonials({ items, isPlaceholder }: TestimonialsProps) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="testimonials-title" className="section paper">
      <div className="shell">
        <Reveal className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="eyebrow">Kind words</p>
            <h2 id="testimonials-title" className="display mt-5 max-w-[720px] text-[clamp(40px,5vw,64px)]">
              Celebrations made a little more personal.
            </h2>
          </div>
          {isPlaceholder && (
            <p className="max-w-[300px] rounded-[10px] border border-dashed border-gold/70 px-4 py-3 text-[12.5px] leading-relaxed text-charcoal">
              Placeholder testimonials — to be replaced with real couples&apos; feedback before launch.
            </p>
          )}
        </Reveal>
        <ul className="mt-14 grid gap-6 lg:grid-cols-3">
          {items.slice(0, 3).map((t, i) => (
            <Reveal as="li" key={`${t.name}-${i}`} delay={i * 0.08} className={i === 1 ? "lg:mt-16" : ""}>
              <figure className={`flex h-full flex-col rounded-[18px] p-8 ${TONES[i % TONES.length]}`}>
                <div className="flex gap-0.5 text-gold" aria-label="Five out of five">
                  {Array.from({ length: 5 }, (_, s) => (
                    <Star key={s} size={14} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="mt-6 flex-1 font-serif text-[clamp(22px,2.2vw,27px)] leading-[1.35] text-espresso">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-3 border-t border-line pt-5">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-cream font-serif text-[18px] text-gold" aria-hidden="true">
                    {t.name
                      .split(/\s|&/)
                      .filter(Boolean)
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <span>
                    <span className="block text-[14px] font-semibold text-espresso">{t.name}</span>
                    <span className="block text-[12.5px] text-charcoal">{t.detail}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
