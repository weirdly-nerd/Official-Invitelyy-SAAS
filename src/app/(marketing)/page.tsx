import Link from "next/link";
import Image from "next/image";
import { templates, TEMPLATE_CATEGORIES } from "@/lib/templates";
import TemplateGrid from "@/components/marketing/TemplateGrid";
import ArcCarousel from "@/components/marketing/ArcCarousel";
import FAQAccordion from "@/components/marketing/FAQAccordion";

const marqueeItems = [
  "WEDDING INVITATION",
  "ENGAGEMENT",
  "MEHENDI & HALDI",
  "SANGEET NIGHT",
  "RECEPTION",
  "GRIHA PRAVESH",
  "READY IN 2 MINUTES",
  "RSVP TRACKING",
  "WISHES WALL",
  "WHATSAPP SHARING",
  "INVITATION VIDEO WITH SONG",
  "PDF INVITATION",
];

const heroCarousel = [
  { src: "/template_thumbnail/royal-burgundy.webp", alt: "Royal Burgundy invitation theme" },
  { src: "/template_thumbnail/royal-gateway.webp", alt: "Royal Gateway invitation theme" },
  { src: "/template_thumbnail/royal-lotus.webp", alt: "Royal Lotus invitation theme" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-20">
        <div className="relative mx-auto w-[min(1180px,92vw)] text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gradient-to-br from-[#FAEED4] to-[#F4E2BC] px-4 py-[7px] font-jost text-[12px] tracking-[0.03em] text-[#6E5520]">
            <span className="h-[5px] w-[5px] rounded-full bg-gold" />
            India&apos;s #1 platform for digital wedding invitations
          </span>
          <h1 className="mt-6 font-marcellus text-[clamp(35px,5.6vw,70px)] leading-[1.1] tracking-[-0.02em] text-ink">
            Indian wedding invitations,
            <br />
            <span className="relative whitespace-nowrap text-maroon">
              made effortless
              <svg
                className="iv-underline absolute -bottom-[.16em] left-0 h-[.3em] w-full overflow-visible"
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  vectorEffect="non-scaling-stroke"
                  d="M3 8C60 3 120 2 180 5s90 4 117 2"
                />
              </svg>
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-[53ch] font-jost text-[clamp(15px,1.6vw,17.5px)] text-ink/60">
            Shaadi, engagement, mehendi, sangeet and reception — one link for all of it.
            Mobile-first luxury themes, scratch reveals, RSVP tracking and WhatsApp sharing, live
            in under five minutes. Plus a video with your song and a PDF of your card, included.
          </p>
        </div>

        {/* Hero arc carousel */}
        <ArcCarousel items={heroCarousel} />

        <div className="mx-auto w-[min(1180px,92vw)] text-center">
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link href="/register" className="iv-btn iv-btn-fill">
              <span>Build my invitation</span>
              <span className="iv-arw relative z-[2]">→</span>
            </Link>
            <Link href="/templates" className="iv-btn iv-btn-ghost">
              <span>Browse designs</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Marquee ticker */}
      <div className="relative z-10 -mt-px overflow-hidden border-y border-ink/10 bg-paper py-4">
        <div className="iv-marquee" style={{ ["--iv-marquee-duration" as string]: "38s" }}>
          <div className="flex items-center gap-[34px] whitespace-nowrap pr-[34px]">
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <span key={i} className="flex items-center gap-[34px]">
                <span className="font-jost text-[11.5px] tracking-[0.2em] text-ink/60">{item}</span>
                <em className="not-italic text-[9px] text-gold">◆</em>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Template Gallery */}
      <section id="gallery" className="bg-[#F6F0E7] py-28">
        <div className="mx-auto w-[min(1180px,92vw)]">
          <div className="grid justify-items-center gap-3.5 text-center">
            <span className="font-jost text-[11.5px] tracking-[0.26em] text-gold">TEMPLATES</span>
            <h2 className="font-marcellus text-[clamp(28px,3.8vw,47px)] text-ink">
              See the whole page before you pay
            </h2>
            <p className="max-w-[52ch] font-jost text-[15px] text-ink/60">
              Browse our collection of handcrafted templates for every Indian wedding style.
            </p>
          </div>
          <div className="mt-14">
            <TemplateGrid templates={templates} categories={[...TEMPLATE_CATEGORIES]} limit={6} />
          </div>
          <div className="mt-14 grid justify-items-center gap-3.5">
            <Link href="/templates" className="iv-btn iv-btn-ink">
              <span>View all templates</span>
              <span className="iv-arw relative z-[2]">→</span>
            </Link>
            <p className="max-w-[54ch] text-center font-jost text-[13px] text-ink/60">
              Every screen above becomes yours: your family name, your date, your venue, your
              photos.
            </p>
          </div>
        </div>
      </section>

      {/* Two sides to every invitation */}
      <section className="bg-[#F6F0E7] py-28">
        <div className="mx-auto w-[min(1180px,92vw)]">
          <div className="grid justify-items-center gap-3.5 text-center">
            <h2 className="font-marcellus text-[clamp(28px,3.8vw,47px)] text-ink">
              Two sides to every invitation
            </h2>
            <p className="max-w-[52ch] font-jost text-[15px] text-ink/60">
              Same editor, same price. Your guests get the details they need, and you get a place
              to keep everything they send back.
            </p>
          </div>
          <div className="relative mt-14 grid border-y border-ink/10 lg:grid-cols-2">
            <div className="py-9 lg:py-11 lg:pr-12">
              <span className="inline-flex items-center gap-2 font-jost text-[12.5px] text-gold">
                <span className="h-[5px] w-[5px] rounded-full bg-gold" />
                The invitation
              </span>
              <h3 className="mt-3.5 max-w-[15ch] font-marcellus text-[25px] text-ink">
                Everything your guests need to show up
              </h3>
              <p className="mt-2.5 max-w-[40ch] font-jost text-[14.5px] text-ink/60">
                A full event website: your story, every function, the venue, and a guest list that
                fills itself in as replies come back.
              </p>
              <ul className="mt-6 grid gap-2.5">
                {[
                  "RSVP form with a live, exportable guest list",
                  "Multi-day programme with timings and dress code",
                  "Live map and directions to each venue",
                  "Add-to-calendar for every function",
                ].map((item) => (
                  <li key={item} className="relative pl-[18px] font-jost text-[13.5px] text-ink/80">
                    <span className="absolute left-0 top-[.62em] h-px w-[7px] bg-sage" />
                    {item}
                  </li>
                ))}
              </ul>
              <span className="mt-6 block border-t border-ink/10 pt-[1.125rem] font-jost text-[12.5px] text-ink/60">
                Wedding · Engagement · Mehendi · Haldi · Sangeet · Reception
              </span>
            </div>
            <div className="border-t border-ink/10 py-9 lg:border-t-0 lg:py-11 lg:pl-12">
              <span className="inline-flex items-center gap-2 font-jost text-[12.5px] text-gold">
                <span className="h-[5px] w-[5px] rounded-full bg-gold" />
                The reveal &amp; the wishes
              </span>
              <h3 className="mt-3.5 max-w-[15ch] font-marcellus text-[25px] text-ink">
                A page that opens like a gift
              </h3>
              <p className="mt-2.5 max-w-[40ch] font-jost text-[14.5px] text-ink/60">
                More than a PDF sitting in a group chat. Guests scratch the date open, then leave
                a message you keep long after the wedding.
              </p>
              <ul className="mt-6 grid gap-2.5">
                {[
                  "Scratch or tap to reveal the wedding date",
                  "A public wishes wall every guest signs",
                  "Moderate wishes before they appear",
                  "One link, unlimited opens, shared as a WhatsApp card",
                ].map((item) => (
                  <li key={item} className="relative pl-[18px] font-jost text-[13.5px] text-ink/80">
                    <span className="absolute left-0 top-[.62em] h-px w-[7px] bg-sage" />
                    {item}
                  </li>
                ))}
              </ul>
              <span className="mt-6 block border-t border-ink/10 pt-[1.125rem] font-jost text-[12.5px] text-ink/60">
                Scratch reveal on every plan
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works — 3 Steps */}
      <section id="how-it-works" className="bg-paper py-28">
        <div className="mx-auto w-[min(1180px,92vw)]">
          <div className="grid justify-items-center gap-3.5 text-center">
            <span className="font-jost text-[11.5px] tracking-[0.26em] text-gold">
              HOW IT WORKS
            </span>
            <h2 className="font-marcellus text-[clamp(28px,3.8vw,47px)] text-ink">
              Create your invitation in under <span className="text-maroon">1 minute</span>
            </h2>
            <p className="max-w-[52ch] font-jost text-[15px] text-ink/60">
              Three simple steps. No design skills needed. No app to install.
            </p>
          </div>
          <div className="relative mt-16 grid gap-6 md:grid-cols-3">
            {/* Connecting arrows (desktop) */}
            <div className="pointer-events-none absolute left-[33.3%] top-[60px] hidden h-px w-[33.4%] md:block">
              <div className="h-px w-full bg-gradient-to-r from-gold/40 via-gold to-gold/40" />
              <svg className="absolute -right-2 -top-[5px] h-3 w-3 text-gold" viewBox="0 0 12 12" fill="currentColor"><path d="M2 1l8 5-8 5z" /></svg>
              <svg className="absolute -left-2 -top-[5px] h-3 w-3 rotate-180 text-gold" viewBox="0 0 12 12" fill="currentColor"><path d="M2 1l8 5-8 5z" /></svg>
            </div>

            {[
              {
                num: "01",
                icon: "🎨",
                title: "Choose a template",
                desc: "Pick a design that matches your wedding style — preview the full page before you decide.",
              },
              {
                num: "02",
                icon: "✏️",
                title: "Customise & publish",
                desc: "Add your story, events, photos and venue. Hit publish when it looks perfect.",
              },
              {
                num: "03",
                icon: "📲",
                title: "Share anywhere",
                desc: "Send the link on WhatsApp. Your guests open it on any phone — no app needed.",
              },
            ].map((s) => (
              <div
                key={s.num}
                className="relative rounded-[18px] border border-ink/10 bg-white p-8 text-center shadow-[0_1px_3px_rgba(58,46,56,.06)] transition-shadow hover:shadow-[0_12px_32px_-12px_rgba(176,58,99,.2)]"
              >
                <span className="font-marcellus text-[52px] leading-none text-ink/[.06]">{s.num}</span>
                <div className="mx-auto -mt-4 mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#FAEED4] to-[#F4E2BC] text-2xl">
                  {s.icon}
                </div>
                <h3 className="font-marcellus text-[20px] text-ink">{s.title}</h3>
                <p className="mx-auto mt-2.5 max-w-[30ch] font-jost text-[13.5px] leading-relaxed text-ink/60">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/register" className="iv-btn iv-btn-fill">
              <span>Start now — it&apos;s free</span>
              <span className="iv-arw relative z-[2]">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-[#F6F0E7] py-28">
        <div className="mx-auto w-[min(1180px,92vw)]">
          <div className="grid justify-items-center gap-3.5 text-center">
            <span className="font-jost text-[11.5px] tracking-[0.26em] text-gold">PRICING</span>
            <h2 className="font-marcellus text-[clamp(28px,3.8vw,47px)] text-ink">Simple pricing</h2>
            <p className="max-w-[52ch] font-jost text-[15px] text-ink/60">
              One flat price for every invitation. No hidden fees.
            </p>
          </div>
          <div className="relative mx-auto mt-14 w-[min(520px,92vw)] rounded-2xl bg-white px-9 pb-8 pt-10 shadow-[0_40px_80px_-50px_rgba(58,46,56,.5)]">
            <div className="flex items-start justify-between gap-5">
              <div>
                <h3 className="max-w-[12ch] font-marcellus text-[23px] leading-[1.25] text-ink">
                  Single Invitation
                </h3>
                <p className="mt-2 font-jost text-[12.5px] text-ink/60">
                  Fully personalised · live for 3 months
                </p>
                <p className="mt-1 font-jost text-[12px] text-ink/50">
                  Same price for every template.
                </p>
              </div>
              <div className="whitespace-nowrap text-right">
                <span className="font-marcellus text-[44px] tracking-[-0.02em] text-ink">₹2,000</span>
                <span className="ml-1 font-jost text-[12px] text-ink/60">per invitation</span>
              </div>
            </div>
            <ul className="mt-6 grid gap-2.5 border-t border-ink/10 pt-6">
              {[
                "One invitation, any template",
                "Your own subdomain",
                "Live for 3 months, renewable",
                "RSVP tracking + wishes wall",
                "Up to 30 photos, unlimited events",
                "No watermark",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 font-jost text-[13.5px] text-ink/80">
                  <span className="mt-0.5 grid h-[17px] w-[17px] shrink-0 place-items-center rounded-full bg-maroon text-[9px] text-white">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/register" className="iv-btn iv-btn-ink mt-6 w-full justify-center py-4">
              <span>Create your page — ₹2,000</span>
              <span className="iv-arw relative z-[2]">→</span>
            </Link>
            <p className="mt-4 text-center font-jost text-[12px] text-ink/60">
              <Link href="/templates" className="text-maroon underline underline-offset-[3px]">
                See the whole page first
              </Link>
              {" "}— then decide. Typed something wrong? Edits stay free.
            </p>
            <div className="mt-3.5 flex flex-wrap justify-center gap-5 font-jost text-[11.5px] text-ink/60">
              <span>Secure payment via Razorpay</span>
              <span>UPI, cards &amp; netbanking</span>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="bg-paper py-28">
        <div className="mx-auto w-[min(1180px,92vw)]">
          <div className="grid justify-items-center gap-3.5 text-center">
            <span className="font-jost text-[11.5px] tracking-[0.26em] text-gold">
              WHY INVITELYY
            </span>
            <h2 className="font-marcellus text-[clamp(28px,3.8vw,47px)] text-ink">
              What printed cards can&apos;t do
            </h2>
            <p className="max-w-[52ch] font-jost text-[15px] text-ink/60">
              See how a digital invitation compares to the alternatives.
            </p>
          </div>
          <div className="mt-14 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse font-jost text-[14px]">
              <thead>
                <tr>
                  <th className="w-[28%] pb-4 pr-4 text-left text-[12px] tracking-[0.1em] text-ink/50">FEATURE</th>
                  <th className="w-[24%] pb-4 text-center text-[12px] tracking-[0.1em] text-ink/50">PRINTED CARDS</th>
                  <th className="w-[24%] pb-4 text-center text-[12px] tracking-[0.1em] text-ink/50">WHATSAPP VIDEO</th>
                  <th className="w-[24%] rounded-t-xl bg-maroon/[.06] pb-4 text-center text-[12px] tracking-[0.1em] text-maroon">INVITELYY</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/[.06]">
                {[
                  { feature: "Cost", printed: "High", video: "Moderate", us: "Low", good: true },
                  { feature: "Customisation", printed: "Limited", video: "Hard", us: "Easy", good: true },
                  { feature: "Interactivity", printed: "Static", video: "View-only", us: "Responsive", good: true },
                  { feature: "Updating after send", printed: "Impossible", video: "Difficult", us: "Instant", good: true },
                  { feature: "RSVP tracking", printed: "Manual calls", video: "None", us: "Built-in", good: true },
                  { feature: "Sharing", printed: "Physical delivery", video: "Forward mess", us: "One link", good: true },
                ].map((row) => (
                  <tr key={row.feature}>
                    <td className="py-4 pr-4 font-medium text-ink">{row.feature}</td>
                    <td className="py-4 text-center text-ink/50">{row.printed}</td>
                    <td className="py-4 text-center text-ink/50">{row.video}</td>
                    <td className="bg-maroon/[.06] py-4 text-center font-medium text-maroon">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="grid h-[18px] w-[18px] place-items-center rounded-full bg-maroon text-[9px] text-white">✓</span>
                        {row.us}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-paper py-28">
        <div className="mx-auto w-[min(1180px,92vw)]">
          <div className="grid justify-items-center gap-3.5 text-center">
            <div className="iv-orn">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M8 1l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" strokeWidth="1" />
              </svg>
            </div>
            <h2 className="font-marcellus text-[clamp(28px,3.8vw,47px)] text-ink">Loved by couples</h2>
            <p className="max-w-[52ch] font-jost text-[15px] text-ink/60">
              Real stories from families who celebrated with Invitelyy.
            </p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-3">
            {[
              {
                quote: "Our guests were genuinely amazed by the scratch card date reveal. The WhatsApp preview looked so elegant!",
                name: "Priya & Rohan",
                meta: "Mumbai · Dec 2025",
              },
              {
                quote: "Saved us at least ₹30,000 on printed cards and courier hassles. Managing RSVPs on the dashboard was effortless.",
                name: "Ananya & Kabir",
                meta: "Delhi · Nov 2025",
              },
              {
                quote: "The Wishes Wall is our favourite part — we still go back and read all the heartfelt messages from our family.",
                name: "Meera & Siddharth",
                meta: "Bangalore · Jan 2026",
              },
            ].map((t) => (
              <figure
                key={t.name}
                className="flex flex-col justify-between rounded-[14px] border border-ink/10 bg-white p-6 shadow-[0_1px_2px_rgba(58,46,56,.05)]"
              >
                <blockquote className="font-jost text-[13.5px] italic leading-relaxed text-ink/80">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 border-t border-ink/10 pt-4">
                  <span className="block font-marcellus text-[15px] text-ink">{t.name}</span>
                  <span className="block font-jost text-[11.5px] text-ink/60">{t.meta}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-blush py-28">
        <div className="mx-auto w-[min(720px,92vw)]">
          <div className="grid justify-items-center gap-3.5 text-center">
            <h2 className="font-marcellus text-[clamp(28px,3.8vw,47px)] text-ink">
              Questions? Answers.
            </h2>
            <p className="font-jost text-[15px] text-ink/60">Everything you need to know before you start.</p>
          </div>
          <div className="mt-10">
            <FAQAccordion
              faqs={[
                {
                  q: "Do my guests need to install an app?",
                  a: "No. Your invitation is a regular webpage — guests just tap the link you share on WhatsApp and it opens in their browser, on any phone.",
                },
                {
                  q: "Do I also get a video and a PDF of my invitation?",
                  a: "Yes, every invitation is 3-in-1. Once it is live you get the invitation website, a 30-second video of your card with your song and a PDF with every section and photo.",
                },
                {
                  q: "Can I change the template after publishing?",
                  a: "Yes, you can switch templates from your dashboard at any time before or after going live — your content carries over automatically.",
                },
                {
                  q: "What happens when my plan expires?",
                  a: "Your invitation stays visible for a 7-day grace period after expiry, then shows a soft \"thank you for celebrating with us\" page with a one-click renew button.",
                },
                {
                  q: "Is the scratch-to-reveal date feature available on all plans?",
                  a: "Yes, scratch-to-reveal is included on every plan, including the free 7-day preview.",
                },
                {
                  q: "How do refunds work?",
                  a: "See our Refund Policy page for the full terms — in short, unused plans can be refunded within 24 hours of purchase, before your invitation goes live.",
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section
        className="relative overflow-hidden bg-maroon text-center text-white"
        style={{ paddingBlock: "6.5rem" }}
      >
        <div className="relative mx-auto w-[min(1180px,92vw)]">
          <h2 className="font-marcellus text-[clamp(28px,4vw,46px)]">Ready to send your link?</h2>
          <p className="mt-3.5 font-jost text-[15.5px] opacity-80">
            Claim your link in two minutes, then invite whoever you like.
          </p>
          <Link href="/register" className="iv-btn iv-btn-light mt-8">
            <span>Start free today</span>
            <span className="iv-arw relative z-[2]">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
