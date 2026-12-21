"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Wordmark from "./Wordmark";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/templates", label: "Explore Templates" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#features", label: "Features" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,padding] duration-500 ${
        compact ? "border-line bg-ivory/92 py-2.5 backdrop-blur-[6px]" : "border-transparent py-5"
      }`}
    >
      <nav aria-label="Main" className="shell flex items-center justify-between gap-6">
        <Wordmark />

        <ul className="hidden items-center gap-8 lg:flex">
          {LINKS.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className="link-quiet py-1 text-[13.5px] font-medium text-charcoal transition-colors hover:text-espresso aria-[current=page]:text-espresso aria-[current=page]:[background-size:100%_1px]"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-5 lg:flex">
          <Link href={user ? "/dashboard" : "/login"} className="link-quiet text-[13.5px] font-medium text-charcoal hover:text-espresso">
            {user ? "Dashboard" : "Log In"}
          </Link>
          <Link href="/create" className={`btn ${compact ? "btn-sm" : ""}`}>
            Create Your Invitation <ArrowRight size={15} className="arrow" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/create" className="btn btn-sm">
            Create Invitation
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="grid h-10 w-10 place-items-center rounded-full text-espresso transition hover:bg-beige"
          >
            <Menu size={21} />
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fade-in paper fixed inset-0 z-[60] flex flex-col lg:hidden">
          <div className="shell flex items-center justify-between py-5">
            <Wordmark />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full hover:bg-beige">
              <X size={21} />
            </button>
          </div>
          <ul className="shell mt-6 grid gap-1">
            {LINKS.map((link, i) => (
              <li key={link.label} className="rise-in" style={{ ["--delay" as string]: `${0.04 * i}s` }}>
                <Link href={link.href} onClick={() => setOpen(false)} className="display block border-b border-line py-4 text-[34px]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="shell mt-auto grid gap-3 pb-10">
            <Link href="/create" onClick={() => setOpen(false)} className="btn w-full">
              Create Your Invitation <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link href={user ? "/dashboard" : "/login"} onClick={() => setOpen(false)} className="btn btn-outline w-full">
              {user ? "Dashboard" : "Log In"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
