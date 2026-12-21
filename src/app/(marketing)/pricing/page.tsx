import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getSettings } from "@/lib/invite/repository";
import { siteUrl } from "@/lib/site";

/** Admin changes to designs, testimonials and pricing appear within five minutes. */
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Pricing",
  description: "One simple price per digital wedding invitation — every design, unlimited guests, RSVPs and edits.",
  alternates: { canonical: `${siteUrl()}/pricing` },
};

const INCLUDED = [
  "Every design in the collection",
  "Your own link, e.g. /invite/riya-and-aryan",
  "Unlimited events, guests and edits",
  "Up to 24 gallery photographs",
  "RSVPs with CSV export",
  "Live countdown, maps and directions",
  "WhatsApp sharing and a printable QR code",
  "No Invitelyy watermark on your invitation",
];

export default async function PricingPage() {
  const { requirePaymentToPublish, priceInr } = await getSettings();
  return (
    <div className="paper">
      <section className="shell grid gap-14 pb-28 pt-[150px] lg:grid-cols-[1fr_440px] lg:items-start">
        <div>
          <p className="eyebrow">Pricing</p>
          <h1 className="display mt-4 max-w-[600px] text-[clamp(38px,5vw,64px)] tracking-[-0.03em]">One invitation. One simple price.</h1>
          <p className="lede mt-5 max-w-[520px]">
            Design and preview for free, as long as you like. You only pay when you&apos;re ready to publish and share your link — once, with no subscription.
          </p>
        </div>
        <div className="stationery rounded-[20px] border border-line bg-cream p-8 sm:p-9">
          <p className="font-sans text-[19px] font-semibold tracking-[-0.015em] text-espresso">Single invitation</p>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="font-sans text-[52px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-espresso">{requirePaymentToPublish ? `₹${priceInr.toLocaleString("en-IN")}` : "Free"}</span>
            {requirePaymentToPublish && <span className="text-[14px] text-charcoal">one-time, per invitation</span>}
          </p>
          <p className="mt-2 text-[13px] text-charcoal">Same price for every design. Secure payment by Razorpay.</p>
          <ul className="mt-8 grid gap-3 border-t border-line pt-7">
            {INCLUDED.map((f) => (
              <li key={f} className="flex items-start gap-3 text-[14.5px]">
                <Check size={16} className="mt-0.5 shrink-0 text-sage" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
          <Link href="/create" className="btn mt-9 w-full">
            Create Your Invitation <ArrowRight size={15} className="arrow" aria-hidden="true" />
          </Link>
          <Link href="/templates" className="link-quiet mt-4 block text-center text-[14px] text-charcoal">
            Explore the designs first
          </Link>
        </div>
      </section>
    </div>
  );
}
