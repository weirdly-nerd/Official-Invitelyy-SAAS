"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminHeader, Loading, Notice, Pill } from "@/components/admin/AdminUi";
import { adminSend, useAdminData } from "@/components/admin/useAdminData";

interface Report {
  _id: string;
  invitationId: string;
  slug: string;
  reason: string;
  details: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
}

const FILTERS = [
  ["open", "Open"],
  ["resolved", "Resolved"],
  ["dismissed", "Dismissed"],
  ["all", "All"],
] as const;

export default function AdminReports() {
  const [status, setStatus] = useState<(typeof FILTERS)[number][0]>("open");
  const { data, error, loading, reload } = useAdminData<{ reports: Report[] }>(`/api/admin/reports?status=${status}`);
  const [msg, setMsg] = useState({ error: "", ok: "" });

  async function resolve(r: Report, next: Report["status"], unpublish = false) {
    if (unpublish) {
      if (!window.confirm(`Unpublish /invite/${r.slug}? The owner can republish after editing.`)) return;
      const err = await adminSend(`/api/admin/invitations/${r.invitationId}`, "PATCH", { action: "unpublish" });
      if (err) return setMsg({ error: err, ok: "" });
    }
    const err = await adminSend(`/api/admin/reports/${r._id}`, "PATCH", { status: next });
    setMsg({ error: err, ok: err ? "" : unpublish ? "Invitation unpublished and report resolved." : `Report ${next}.` });
    if (!err) await reload();
  }

  return (
    <div>
      <AdminHeader eyebrow="Trust & safety" title="Reports">
        <div role="radiogroup" aria-label="Report status" className="inline-flex rounded-full border border-line bg-cream p-1">
          {FILTERS.map(([v, l]) => (
            <button key={v} type="button" role="radio" aria-checked={status === v} onClick={() => setStatus(v)} className="rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-charcoal aria-checked:bg-espresso aria-checked:text-ivory">
              {l}
            </button>
          ))}
        </div>
      </AdminHeader>
      <p className="lede mt-3 max-w-[620px]">Guests can report an invitation from the link at the foot of every published page.</p>
      <Notice error={msg.error || error} ok={msg.ok} />
      {loading && !data ? (
        <Loading />
      ) : data && data.reports.length === 0 ? (
        <p className="mt-10 rounded-[16px] border border-line bg-cream px-6 py-12 text-center text-charcoal">Nothing here. All clear.</p>
      ) : (
        <ul className="mt-8 grid gap-4">
          {data?.reports.map((r) => (
            <li key={r._id} className="rounded-[16px] border border-line bg-cream p-5">
              <div className="flex flex-wrap items-center gap-3">
                <Pill tone={r.status === "open" ? "bad" : r.status === "resolved" ? "good" : "neutral"}>{r.status}</Pill>
                <span className="font-semibold capitalize">{r.reason}</span>
                <Link href={`/invite/${r.slug}`} target="_blank" className="text-[14px] underline underline-offset-2">
                  /invite/{r.slug}
                </Link>
                <span className="ml-auto text-[12.5px] text-charcoal">{new Date(r.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
              </div>
              {r.details && <p className="mt-3 max-w-[72ch] text-[14.5px] text-charcoal">&ldquo;{r.details}&rdquo;</p>}
              {r.status === "open" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-sm" onClick={() => resolve(r, "resolved", true)}>
                    Unpublish & resolve
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => resolve(r, "resolved")}>
                    Mark resolved
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => resolve(r, "dismissed")}>
                    Dismiss
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
