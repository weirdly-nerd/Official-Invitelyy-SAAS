"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/ui/Logo";

export default function Navbar() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "/templates", label: "Templates" },
    { href: "/#how-it-works", label: "How it works" },
    { href: "/pricing", label: "Pricing" },
    { href: "/faq", label: "FAQ" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header
      className={`fixed left-0 top-0 z-[900] w-full transition-[background,box-shadow] duration-500 ${
        scrolled ? "bg-paper/95 shadow-[0_1px_3px_rgba(58,46,56,.08)] backdrop-blur-md" : ""
      }`}
    >
      <nav className="mx-auto flex w-[min(1180px,92vw)] items-center justify-between gap-6 h-[74px]">
        <Link href="/" className="flex items-center" aria-label="Invitelyy home">
          <Logo size="md" preload />
        </Link>

        <div className="hidden gap-[30px] font-jost text-[14px] md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group relative py-1 text-ink/60 transition-colors duration-[350ms] hover:text-ink"
            >
              {link.label}
              <span className="absolute bottom-0 left-0 h-px w-full origin-right scale-x-0 bg-maroon transition-transform duration-[450ms] ease-[cubic-bezier(.22,.61,.36,1)] group-hover:origin-left group-hover:scale-x-100" />
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4 font-jost text-[14px]">
          {user ? (
            <Link
              href="/dashboard"
              className="iv-btn iv-btn-fill hidden px-[22px] py-[11px] text-[13.5px] sm:inline-flex"
            >
              <span>Dashboard</span>
              <span className="iv-arw relative z-[2]">→</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden text-ink/70 transition-colors hover:text-ink md:inline"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="iv-btn iv-btn-fill hidden px-[22px] py-[11px] text-[13.5px] sm:inline-flex"
              >
                <span>Create your page</span>
                <span className="iv-arw relative z-[2]">→</span>
              </Link>
            </>
          )}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            type="button"
            className="relative h-3.5 w-[26px] md:hidden"
            aria-label="Toggle navigation menu"
          >
            <i
              className="absolute left-0 block h-[1.5px] w-full bg-ink transition-transform duration-300"
              style={{
                top: 0,
                transform: mobileOpen ? "translateY(5.5px) rotate(45deg)" : "none",
              }}
            />
            <i
              className="absolute bottom-0 left-0 block h-[1.5px] w-full bg-ink transition-transform duration-300"
              style={{
                transform: mobileOpen ? "translateY(-5.5px) rotate(-45deg)" : "none",
              }}
            />
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-line bg-paper px-6 pb-6 pt-4 md:hidden">
          <div className="grid gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 font-jost text-[15px] text-ink/70 hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 grid gap-2 border-t border-line pt-4">
            {user ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="iv-btn iv-btn-fill justify-center py-3 text-[14px]"
              >
                <span>Dashboard</span>
                <span className="iv-arw relative z-[2]">→</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-center font-jost text-[15px] text-ink/70"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="iv-btn iv-btn-fill justify-center py-3 text-[14px]"
                >
                  <span>Create your page</span>
                  <span className="iv-arw relative z-[2]">→</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
