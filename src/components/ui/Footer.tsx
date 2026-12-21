import Link from "next/link";
import Logo from "@/components/ui/Logo";

export default function Footer() {
  return (
    <footer className="overflow-hidden bg-ink pt-20 font-jost text-[13.5px] text-white/60">
      <div className="mx-auto w-[min(1180px,92vw)]">
        <div className="grid grid-cols-2 gap-x-7 gap-y-9 md:grid-cols-3 lg:grid-cols-[1.7fr_repeat(4,1fr)] lg:gap-10">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link href="/" className="inline-flex items-center" aria-label="Invitelyy home">
              <Logo size="md" variant="dark" />
            </Link>
            <p className="mt-[1.125rem] max-w-[34ch] leading-[1.7] text-white/50">
              Digital wedding invitations for Indian families. Interactive themes, RSVP tracking, a
              public wishes wall and instant WhatsApp sharing.
            </p>
            <p className="mt-6 text-xs text-white/40">Made with love for Indian weddings worldwide.</p>
          </div>

          <div>
            <h4 className="mb-[18px] font-marcellus text-[15px] font-normal tracking-normal text-white">
              Quick links
            </h4>
            <ul className="grid gap-2.5">
              {[
                { href: "/templates", label: "Templates" },
                { href: "/#how-it-works", label: "How it works" },
                { href: "/pricing", label: "Pricing" },
                { href: "/templates", label: "Theme gallery" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-white/60 transition-colors duration-[350ms] hover:text-gold-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-[18px] font-marcellus text-[15px] font-normal tracking-normal text-white">
              Popular themes
            </h4>
            <ul className="grid gap-2.5">
              {[
                { href: "/templates", label: "Royal Burgundy" },
                { href: "/templates", label: "Royal Gateway" },
                { href: "/templates", label: "Royal Lotus" },
                { href: "/templates", label: "Mountain Bliss" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-white/60 transition-colors duration-[350ms] hover:text-gold-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-[18px] font-marcellus text-[15px] font-normal tracking-normal text-white">
              Support
            </h4>
            <ul className="grid gap-2.5">
              {[
                { href: "/faq", label: "FAQ & guides" },
                { href: "/contact", label: "Contact us" },
                { href: "/pricing", label: "Pricing plans" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-white/60 transition-colors duration-[350ms] hover:text-gold-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-[18px] font-marcellus text-[15px] font-normal tracking-normal text-white">
              Legal
            </h4>
            <ul className="grid gap-2.5">
              {[
                { href: "/privacy-policy", label: "Privacy policy" },
                { href: "/terms", label: "Terms of service" },
                { href: "/refund-policy", label: "Refund policy" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-white/60 transition-colors duration-[350ms] hover:text-gold-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-5 text-[12.5px] text-white/40">
          <span>&copy; 2026 Invitelyy. All rights reserved.</span>
          <span>Designed and built in India</span>
        </div>

        <div
          className="relative overflow-hidden"
          style={{ marginTop: "clamp(34px, 5vw, 58px)", height: "clamp(70px, 14vw, 202px)" }}
        >
          <span className="iv-wordmark">Invitelyy</span>
        </div>
      </div>
    </footer>
  );
}
