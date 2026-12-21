import Link from "next/link";
import { CalendarClock, MapPin, MessageSquareHeart, Navigation } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import PhoneDemo from "./PhoneDemo";

const NOTES = [
  { icon: CalendarClock, title: "Every ceremony, in order", body: "Haldi at ten, sangeet at half past seven — each with its own time, place and note." },
  { icon: Navigation, title: "Directions in one tap", body: "Guests open the venue straight in Google Maps, no forwarding of pins required." },
  { icon: MessageSquareHeart, title: "Replies that arrive organised", body: "RSVPs, guest counts and dietary notes land in your dashboard, ready to export." },
  { icon: MapPin, title: "Made for WhatsApp", body: "Built mobile-first, with a share preview that looks as good as the invitation." },
];

export default function LivePreview() {
  return (
    <section aria-labelledby="live-title" className="section paper overflow-hidden">
      <div className="shell grid items-center gap-16 lg:grid-cols-[1fr_auto_1fr]">
        <Reveal className="lg:order-1">
          <p className="eyebrow">Live invitation preview</p>
          <h2 id="live-title" className="display mt-5 text-[clamp(40px,5vw,64px)]">
            Not a card. <em className="text-gold">A little website</em> for your wedding.
          </h2>
          <p className="lede mt-6 max-w-[440px]">
            This is a real invitation, running live. Scroll inside the phone — the countdown ticks, the schedule unfolds and the RSVP works exactly as your guests will see it.
          </p>
          <Link href="/preview/sunset-in-udaipur" className="btn btn-outline mt-9">
            Open it full screen
          </Link>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto lg:order-2">
          <PhoneDemo />
        </Reveal>

        <ul className="grid gap-8 lg:order-3">
          {NOTES.map(({ icon: Icon, title, body }, i) => (
            <Reveal as="li" key={title} delay={0.1 + i * 0.07} className="grid grid-cols-[40px_1fr] gap-4">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-cream text-gold">
                <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-serif text-[22px] leading-tight">{title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-charcoal">{body}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
