"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { BarChart3, Flag, FolderTree, LayoutTemplate, Loader2, Mails, Quote, Settings2, Users, type LucideIcon } from "lucide-react";
import Wordmark from "@/components/ui/Wordmark";
import { useAuth } from "@/context/AuthContext";

const LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Overview", icon: BarChart3 },
  { href: "/admin/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/invitations", label: "Invitations", icon: Mails },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reports", label: "Reports", icon: Flag },
  { href: "/admin/testimonials", label: "Testimonials", icon: Quote },
  { href: "/admin/settings", label: "Settings", icon: Settings2 },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (!user.isAdmin) router.replace("/dashboard");
  }, [user, loading, router, pathname]);

  if (loading || !user?.isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="animate-spin text-charcoal" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory md:flex">
      <aside className="border-b border-line bg-[#2C2320] text-champagne md:sticky md:top-0 md:h-screen md:w-[240px] md:shrink-0 md:border-b-0">
        <div className="flex items-center justify-between px-5 py-5">
          <Wordmark tone="light" href="/admin" />
          <span className="rounded-full border border-champagne/30 px-2 py-0.5 text-[10.5px] uppercase tracking-[0.18em]">Admin</span>
        </div>
        <nav aria-label="Admin" className="no-scrollbar overflow-x-auto md:overflow-visible">
          <ul className="flex gap-1 px-3 pb-3 md:grid md:pb-0">
            {LINKS.map(({ href, label, icon: Icon }) => {
              const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className="flex items-center gap-2.5 whitespace-nowrap rounded-[9px] px-3 py-2 text-[13.5px] text-champagne/80 transition hover:bg-white/5 hover:text-ivory aria-[current=page]:bg-ivory aria-[current=page]:text-espresso"
                  >
                    <Icon size={15} strokeWidth={1.7} aria-hidden="true" /> {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden px-5 pt-8 md:block">
          <Link href="/dashboard" className="text-[13px] text-champagne/70 underline-offset-4 hover:text-ivory hover:underline">
            ← Back to your dashboard
          </Link>
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 px-4 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1180px]">{children}</div>
      </main>
    </div>
  );
}
