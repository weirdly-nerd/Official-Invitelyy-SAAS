"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getTemplateById } from "@/lib/templates";

interface Invitation {
  _id: string;
  slug: string;
  templateId: string;
  status: string;
  brideFirstName: string;
  brideLastName: string;
  groomFirstName: string;
  groomLastName: string;
  weddingDate: string;
  visitCount: number;
  createdAt: string;
}

export default function InvitationsPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/invitations")
      .then((r) => r.json())
      .then((data) => setInvitations(data.invitations || []))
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-semibold text-ink">My Invitations</h1>
          <p className="text-ink/40 text-[13px] mt-0.5">{invitations.length} invitation{invitations.length !== 1 ? "s" : ""}</p>
        </div>
        <Link
          href="/dashboard/invitations/new"
          className="px-4 py-2.5 rounded-xl bg-maroon text-white text-[12.5px] font-semibold hover:bg-maroon-deep transition-colors"
        >
          + Create New
        </Link>
      </div>

      {invitations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-ink/[0.06] p-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-maroon/10 flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-maroon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
            </svg>
          </div>
          <h2 className="text-[17px] font-semibold text-ink">No invitations yet</h2>
          <p className="text-ink/40 text-[13px] mt-1.5 mb-6 max-w-xs mx-auto">
            Create your first digital wedding invitation in minutes
          </p>
          <Link
            href="/dashboard/invitations/new"
            className="inline-block px-6 py-2.5 rounded-xl bg-maroon text-white text-[13px] font-semibold hover:bg-maroon-deep transition-colors"
          >
            Create your first invitation
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {invitations.map((inv) => {
            const template = getTemplateById(inv.templateId);
            const initials = `${(inv.brideFirstName || "?")[0]}${(inv.groomFirstName || "?")[0]}`;
            return (
              <Link
                key={inv._id}
                href={`/dashboard/invitations/${inv._id}`}
                className="bg-white rounded-2xl border border-ink/[0.06] p-5 hover:shadow-md hover:border-ink/10 transition-all flex items-center gap-4 group"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-maroon to-maroon-deep flex items-center justify-center shrink-0">
                  <span className="text-white text-[13px] font-bold">{initials}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-ink text-[15px] truncate">
                    {inv.brideFirstName && inv.groomFirstName
                      ? `${inv.brideFirstName} & ${inv.groomFirstName}`
                      : "Untitled Invitation"}
                  </h3>
                  <div className="flex items-center gap-2 mt-1 text-[12px] text-ink/35">
                    <span>{inv.slug}.invitelyy.com</span>
                    {inv.weddingDate && (
                      <>
                        <span>·</span>
                        <span>{new Date(inv.weddingDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                      </>
                    )}
                    {template && (
                      <>
                        <span>·</span>
                        <span>{template.name}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right mr-1 hidden sm:block">
                    <p className="text-[13px] font-semibold text-ink">{inv.visitCount}</p>
                    <p className="text-[10.5px] text-ink/30">visits</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                    inv.status === "live" ? "bg-emerald-50 text-emerald-600" : inv.status === "expired" ? "bg-red-50 text-red-500" : "bg-amber-50 text-amber-600"
                  }`}>
                    {inv.status}
                  </span>
                  <svg className="w-4 h-4 text-ink/20 group-hover:text-ink/40 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
