"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutGrid, Loader2, LogOut, Menu, MessagesSquare, Plus, Settings, ShieldCheck, X, type LucideIcon } from "lucide-react";
import Wordmark from "@/components/ui/Wordmark";
import { useAuth } from "@/context/AuthContext";

const LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Invitations", icon: LayoutGrid },
  { href: "/dashboard/rsvps", label: "RSVP responses", icon: MessagesSquare },
  { href: "/dashboard/settings", label: "Account", icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [user, loading, router, pathname]);

  useEffect(() => {
    const id = window.setTimeout(() => setOpen(false), 0);
    return () => window.clearTimeout(id);
  }, [pathname]);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="animate-spin text-charcoal" aria-label="Loading" />
      </div>
    );
  }

  const nav = (
    <nav aria-label="Dashboard" className="flex h-full flex-col">
      <div className="px-6 py-6">
        <Wordmark />
      </div>
      <div className="px-4">
        <Link href="/create" className="btn w-full">
          <Plus size={15} aria-hidden="true" /> Create New
        </Link>
      </div>
      <ul className="mt-6 grid gap-1 px-3">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] text-charcoal transition hover:bg-beige hover:text-espresso aria-[current=page]:bg-espresso aria-[current=page]:text-ivory"
              >
                <Icon size={16} strokeWidth={1.7} aria-hidden="true" /> {label}
              </Link>
            </li>
          );
        })}
        {user.isAdmin && (
          <li>
            <Link href="/admin" className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] text-charcoal transition hover:bg-beige hover:text-espresso">
              <ShieldCheck size={16} strokeWidth={1.7} aria-hidden="true" /> Admin console
            </Link>
          </li>
        )}
      </ul>
      <div className="mt-auto border-t border-line px-6 py-5">
        <p className="truncate text-[14px] font-semibold text-espresso">{user.name}</p>
        <p className="truncate text-[12.5px] text-charcoal">{user.email}</p>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-charcoal hover:text-espresso"
        >
          <LogOut size={14} aria-hidden="true" /> Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-ivory">
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 border-r border-line bg-cream md:block">{nav}</aside>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-espresso/30" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="fade-in absolute inset-y-0 left-0 w-[280px] bg-cream shadow-xl">{nav}</div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-ivory/84 px-4 backdrop-blur-xl backdrop-saturate-150 md:hidden">
          <button type="button" className="grid h-11 w-11 place-items-center rounded-full transition active:scale-95 hover:bg-beige" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
          <Wordmark />
          <Link href="/create" className="grid h-11 w-11 place-items-center rounded-full bg-espresso text-ivory transition active:scale-95" aria-label="Create new invitation">
            <Plus size={17} />
          </Link>
        </header>
        <main id="main" className="mx-auto w-full max-w-[1180px] px-4 py-10 sm:px-8 lg:px-12">
          {children}
        </main>
      </div>
    </div>
  );
}
