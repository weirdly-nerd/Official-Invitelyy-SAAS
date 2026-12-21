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
          <li key={n} className="rounded-full border border-line bg-ivory px-3 py-1 font-sans text-[12.5px] font-medium text-charcoal">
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
      <p className="mt-5 flex items-baseline gap-2 font-sans text-espresso tabular-nums" aria-hidden="true">
        <span className="text-[32px] font-semibold leading-none tracking-[-0.03em]">54</span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-charcoal">days</span>
        <span className="ml-2 text-[32px] font-semibold leading-none tracking-[-0.03em]">06</span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-charcoal">hrs</span>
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
  { icon: Link2, title: "One Shareable Link", body: "Share your complete wedding invitation anywhere.", wide: true },
  { icon: Smartphone, title: "Mobile First", body: "An invitation that looks beautiful on every screen.", wide: true },
];

export default function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="section scroll-mt-20 bg-cream">
      <div className="shell">
        <Reveal className="mx-auto max-w-[680px] text-center">
          <p className="eyebrow">Features</p>
          <h2 id="features-title" className="display mt-3.5 text-[clamp(32px,4vw,52px)]">
            Everything your celebration needs, in one place.
          </h2>
        </Reveal>
        <ul className="mt-12 grid overflow-hidden rounded-[20px] border border-line bg-cream sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body, detail, wide }, i) => (
            <Reveal
              as="li"
              key={title}
              delay={(i % 4) * 0.05}
              className={`group -mb-px -mr-px border-b border-r border-line bg-cream p-7 transition-colors duration-300 hover:bg-ivory sm:p-8 ${wide ? "lg:col-span-2" : ""}`}
            >
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-beige text-espresso transition-[background-color,color,transform] duration-300 group-hover:scale-[1.04] group-hover:bg-espresso group-hover:text-ivory">
                  <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="font-sans text-[13px] font-semibold tabular-nums text-gold">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="display mt-5 text-[21px] tracking-[-0.02em]">{title}</h3>
              <p className="mt-1.5 max-w-[42ch] text-[15px] leading-[1.55] text-charcoal">{body}</p>
              {detail}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
