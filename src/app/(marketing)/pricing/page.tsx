import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple, transparent pricing for Invitelyy digital wedding invitations.",
};

export default function PricingPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-14">
        <h1 className="text-3xl md:text-5xl font-bold text-foreground">
          Simple, transparent pricing
        </h1>
        <p className="mt-4 text-lg text-foreground/60">
          One flat price per invitation. No hidden fees. Secure payment via Razorpay.
        </p>
      </div>

      <div className="max-w-md mx-auto">
        <div className="bg-card rounded-2xl border border-card-border p-8 hover:shadow-lg transition-shadow">
          <h3 className="text-xl font-bold text-foreground">Single Invitation</h3>
          <p className="text-sm text-foreground/50 mt-1">For couples</p>
          <div className="mt-6">
            <span className="text-4xl font-bold text-foreground">₹2,000</span>
            <span className="text-foreground/50 text-sm"> / invitation</span>
          </div>
          <p className="text-xs text-foreground/40 mt-1">Same price for every template</p>
          <ul className="mt-8 space-y-3">
            {[
              "One invitation",
              "Your own subdomain",
              "Live for 3 months, renewable",
              "RSVP tracking & wishes wall",
              "Up to 30 photos, unlimited events",
              "No watermark",
              "30-second invitation video",
              "PDF download",
              "Free edits anytime",
            ].map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm">
                <svg className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-foreground/70">{f}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/register"
            className="block mt-8 text-center px-6 py-3 rounded-xl gradient-primary text-white font-semibold hover:opacity-90 transition-opacity"
          >
            Create your page
          </Link>
          <Link
            href="/templates"
            className="block mt-3 text-center text-sm text-primary hover:underline"
          >
            Choose a design →
          </Link>
        </div>
      </div>
    </div>
  );
}
