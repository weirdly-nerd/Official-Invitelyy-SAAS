import Link from "next/link";
import { Mail } from "lucide-react";
import Wordmark from "./Wordmark";
import { SUPPORT_EMAIL } from "@/lib/site";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/templates", label: "All Templates" },
      { href: "/templates?category=indian", label: "Wedding Invitations" },
      { href: "/templates?category=engagement", label: "Engagement Invitations" },
      { href: "/templates?category=save-the-date", label: "Save the Date" },
    ],
  },
  {
    title: "Create",
    links: [
      { href: "/create", label: "Start Designing" },
      { href: "/#how-it-works", label: "How It Works" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/faq", label: "FAQs" },
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
    ],
  },
];

/* Lucide no longer ships brand marks, so these are simple outline glyphs. */
function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PinterestGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M10.6 20.6 12.4 13m-1.2 0c-.4-1.8.4-4.4 2.5-4.4 3.4 0 2.6 6-.6 6-1 0-1.6-.8-1.9-1.6" />
    </svg>
  );
}

export default function Footer() {
  const social = [
    { href: "https://www.instagram.com/invitelyy", label: "Invitelyy on Instagram", icon: <InstagramGlyph /> },
    { href: "https://www.pinterest.com/invitelyy", label: "Invitelyy on Pinterest", icon: <PinterestGlyph /> },
    { href: `mailto:${SUPPORT_EMAIL}`, label: "Email Invitelyy", icon: <Mail size={17} strokeWidth={1.5} aria-hidden="true" /> },
  ];

  return (
    <footer className="border-t border-line bg-beige/60 pb-[env(safe-area-inset-bottom)]">
      <div className="shell grid gap-12 py-16 md:grid-cols-[1.3fr_2fr]">
        <div className="max-w-[340px]">
          <Wordmark />
          <p className="mt-4 text-[14.5px] leading-relaxed text-charcoal">
            A digital wedding stationery studio. Beautiful invitations, made personal, shared with everyone you love in a single link.
          </p>
          <ul className="mt-6 flex gap-2.5">
            {social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  aria-label={s.label}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-charcoal transition duration-200 active:scale-95 hover:border-espresso hover:bg-espresso hover:text-ivory"
                  style={{ borderColor: "var(--line-strong)" }}
                >
                  {s.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="eyebrow">{col.title}</p>
              <ul className="mt-5 grid gap-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="link-quiet text-[14.5px] text-charcoal hover:text-espresso">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="shell flex flex-col gap-2 border-t border-line py-7 text-[12.5px] text-charcoal sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Invitelyy. All rights reserved.</p>
        <p className="font-sans text-[13px] font-medium tracking-[-0.005em]">Made with care for celebrations that matter.</p>
      </div>
    </footer>
  );
}
