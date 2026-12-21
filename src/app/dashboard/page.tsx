"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

interface Invitation {
  _id: string;
  slug: string;
  templateId: string;
  status: string;
  brideFirstName: string;
  groomFirstName: string;
  visitCount: number;
  createdAt: string;
}

const statCards = [
  { key: "total", label: "Total", icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10", bg: "from-maroon/10 to-maroon/5", text: "text-maroon" },
  { key: "live", label: "Live", icon: "M13 10V3L4 14h7v7l9-11h-7z", bg: "from-green-50 to-emerald-50", text: "text-emerald-600" },
  { key: "drafts", label: "Drafts", icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z", bg: "from-amber-50 to-orange-50", text: "text-amber-600" },
  { key: "totalVisits", label: "Visits", icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z", bg: "from-blue-50 to-indigo-50", text: "text-blue-600" },
];

export default function DashboardOverview() {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, live: 0, drafts: 0, totalVisits: 0 });

  useEffect(() => {
    fetch("/api/invitations")
      .then((r) => r.json())
      .then((data) => {
        const inv = data.invitations || [];
        setInvitations(inv);
        setStats({
          total: inv.length,
          live: inv.filter((i: Invitation) => i.status === "live").length,
          drafts: inv.filter((i: Invitation) => i.status === "draft").length,
          totalVisits: inv.reduce((acc: number, i: Invitation) => acc + (i.visitCount || 0), 0),
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-7 h-7 border-[3px] border-maroon/20 border-t-maroon rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-[22px] font-semibold text-ink">
          Welcome back, {user?.name?.split(" ")[0]}
        </h1>
        <p className="text-ink/45 text-[13.5px] mt-1">Here&apos;s a quick look at your invitations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {statCards.map((s) => {
          const value = stats[s.key as keyof typeof stats];
          return (
            <div key={s.key} className={`bg-gradient-to-br ${s.bg} rounded-2xl p-5 border border-ink/[0.04]`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-medium text-ink/50 uppercase tracking-wider">{s.label}</span>
                <svg className={`w-4 h-4 ${s.text} opacity-60`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={s.icon} />
                </svg>
              </div>
              <p className={`text-[28px] font-bold ${s.text}`}>{value}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Action */}
      <div className="bg-gradient-to-r from-maroon to-maroon-deep rounded-2xl p-6 mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-white font-semibold text-[15px]">Create a new invitation</h2>
          <p className="text-white/60 text-[12.5px] mt-1">Pick a template, fill your details, go live in minutes</p>
        </div>
        <Link
          href="/dashboard/invitations/new"
          className="px-5 py-2.5 rounded-xl bg-white text-maroon text-[13px] font-semibold hover:bg-white/90 transition-colors shrink-0"
        >
          + Create New
        </Link>
      </div>

      {/* Recent Invitations */}
      <div className="bg-white rounded-2xl border border-ink/[0.06] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink/[0.06]">
          <h2 className="font-semibold text-ink text-[15px]">Recent Invitations</h2>
          {invitations.length > 0 && (
            <Link href="/dashboard/invitations" className="text-[12px] text-maroon font-medium hover:underline">
              View all
            </Link>
          )}
        </div>
        {invitations.length === 0 ? (
          <div className="p-14 text-center">
            <div className="w-14 h-14 rounded-full bg-maroon/10 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-maroon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-[15px] font-semibold text-ink">No invitations yet</h3>
            <p className="text-ink/45 text-[13px] mt-1.5 mb-5">Create your first digital wedding invitation</p>
            <Link
              href="/dashboard/invitations/new"
              className="inline-block px-6 py-2.5 rounded-xl bg-maroon text-white text-[13px] font-semibold hover:bg-maroon-deep transition-colors"
            >
              Create your first invitation
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-ink/[0.04]">
            {invitations.slice(0, 5).map((inv) => (
              <Link
                key={inv._id}
                href={`/dashboard/invitations/${inv._id}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-ink/[0.02] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-maroon/10 to-gold/10 flex items-center justify-center text-[12px] font-bold text-maroon">
                    {(inv.brideFirstName?.[0] || "?")}{(inv.groomFirstName?.[0] || "?")}
                  </div>
                  <div>
                    <p className="text-[13.5px] font-medium text-ink">
                      {inv.brideFirstName && inv.groomFirstName
                        ? `${inv.brideFirstName} & ${inv.groomFirstName}`
                        : inv.slug}
                    </p>
                    <p className="text-[11.5px] text-ink/40 mt-0.5">{inv.slug}.invitelyy.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11.5px] text-ink/40">{inv.visitCount} visits</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                      inv.status === "live"
                        ? "bg-emerald-50 text-emerald-600"
                        : inv.status === "expired"
                        ? "bg-red-50 text-red-500"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {inv.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
