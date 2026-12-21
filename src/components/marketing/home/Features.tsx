import { CalendarRange, Camera, Hourglass, Link2, Map, MailCheck, Smartphone, Sparkles, type LucideIcon } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

interface Feature {
  icon: LucideIcon;
  title: string;
  body: string;
  detail?: React.ReactNode;
  wide?: boolean;
}

const FEATURES: Feature[] = [
  {
    icon: Sparkles,
    title: "Beautiful Templates",
    body: "A curated collection of professionally designed invitation experiences.",
    wide: true,
    detail: (
      <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Some of the designs">
        {["The Ivory Affair", "Garden of Forever", "The Royal Invitation", "Sunset in Udaipur", "The Minimal Chapter"].map((n) => (
          <li key={n} className="rounded-full border border-line bg-ivory px-3 py-1 font-serif text-[14px] italic text-charcoal">
            {n}
          </li>
        ))}
      </ul>
    ),
  },
  { icon: Camera, title: "Your Own Photographs", body: "Upload and personalize your invitation with your favorite memories." },
  { icon: CalendarRange, title: "Multiple Wedding Events", body: "Organize every ceremony and celebration in one invitation." },
  { icon: Map, title: "Interactive Maps", body: "Help guests find their destination with integrated directions." },
  {
    icon: Hourglass,
    title: "Live Countdown",
    body: "Build excitement as your special day approaches.",
    detail: (
      <p className="mt-5 flex items-baseline gap-3 font-serif text-espresso" aria-hidden="true">
        <span className="text-[34px] leading-none">54</span>
        <span className="text-[11px] uppercase tracking-[0.2em] text-charcoal">days</span>
        <span className="text-[34px] leading-none">06</span>
        <span className="text-[11px] uppercase tracking-[0.2em] text-charcoal">hrs</span>
      </p>
    ),
  },
  {
    icon: MailCheck,
    title: "Easy RSVP",
    body: "Collect guest responses and manage attendance.",
    wide: true,
    detail: (
      <div className="mt-6 flex flex-wrap gap-2 text-[12.5px]" aria-hidden="true">
        <span className="rounded-full bg-[#E4E6DC] px-3 py-1.5 text-espresso">84 joyfully accept</span>
        <span className="rounded-full bg-[#F1E4E1] px-3 py-1.5 text-espresso">9 regretfully decline</span>
        <span className="rounded-full border border-line px-3 py-1.5 text-charcoal">3 vegetarian · 2 Jain</span>
      </div>
    ),
  },
  { icon: Link2, title: "One Shareable Link", body: "Share your complete wedding invitation anywhere." },
  { icon: Smartphone, title: "Mobile First", body: "An invitation that looks beautiful on every screen." },
];

export default function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="section scroll-mt-20 bg-cream">
      <div className="shell">
        <Reveal className="mx-auto max-w-[760px] text-center">
          <p className="eyebrow">Features</p>
          <h2 id="features-title" className="display mt-5 text-[clamp(40px,5.2vw,68px)]">
            Everything your celebration needs, in one place.
          </h2>
        </Reveal>
        <ul className="mt-16 grid overflow-hidden rounded-[22px] border border-line sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body, detail, wide }, i) => (
            <Reveal
              as="li"
              key={title}
              delay={(i % 4) * 0.06}
              className={`group -mb-px -mr-px border-b border-r border-line p-8 transition-colors duration-500 hover:bg-ivory ${wide ? "lg:col-span-2" : ""}`}
            >
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-beige text-espresso transition-colors duration-500 group-hover:bg-espresso group-hover:text-ivory">
                  <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="font-serif text-[15px] text-gold">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="display mt-7 text-[27px]">{title}</h3>
              <p className="mt-2.5 max-w-[42ch] text-[14.5px] leading-relaxed text-charcoal">{body}</p>
              {detail}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
