"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { AdminHeader, Loading, Notice, Pager, Pill, Table } from "@/components/admin/AdminUi";
import { adminSend, useAdminData } from "@/components/admin/useAdminData";

interface Row {
  _id: string;
  slug: string;
  status: string;
  visibility: string;
  names: string;
  templateId: string;
  owner: string;
  views: number;
  paid: boolean;
  updatedAt: string;
}

export default function AdminInvitations() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("status");
    if (!fromUrl) return;
    const id = window.setTimeout(() => setStatus(fromUrl), 0);
    return () => window.clearTimeout(id);
  }, []);
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useAdminData<{ invitations: Row[]; total: number; page: number; pages: number }>(
    `/api/admin/invitations?q=${encodeURIComponent(query)}&status=${status}&page=${page}`
  );
  const [msg, setMsg] = useState({ error: "", ok: "" });

  async function act(r: Row, kind: "unpublish" | "delete") {
    const prompt = kind === "delete" ? `Permanently delete "${r.names}" (${r.slug}) and all its RSVPs? This can't be undone.` : `Unpublish "${r.names}"? Guests will see a not-found page.`;
    if (!window.confirm(prompt)) return;
    const err = kind === "delete" ? await adminSend(`/api/admin/invitations/${r._id}`, "DELETE") : await adminSend(`/api/admin/invitations/${r._id}`, "PATCH", { action: "unpublish" });
    setMsg({ error: err, ok: err ? "" : kind === "delete" ? "Invitation deleted." : "Invitation unpublished." });
    if (!err) await reload();
  }

  return (
    <div>
      <AdminHeader eyebrow="Content" title="Invitations">
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <form
            role="search"
            className="relative flex-1 sm:w-[280px]"
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setQuery(q);
            }}
          >
            <label htmlFor="inv-q" className="sr-only">
              Search invitations
            </label>
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal" aria-hidden="true" />
            <input id="inv-q" type="search" className="field pl-10" placeholder="Names or link, then Enter" value={q} onChange={(e) => setQ(e.target.value)} />
          </form>
          <label>
            <span className="sr-only">Status</span>
            <select
              className="field"
              value={status}
              onChange={(e) => {
                setPage(1);
                setStatus(e.target.value);
              }}
            >
              <option value="">All statuses</option>
              <option value="live">Published</option>
              <option value="draft">Drafts</option>
              <option value="expired">Expired</option>
            </select>
          </label>
        </div>
      </AdminHeader>
      <Notice error={msg.error || error} ok={msg.ok} />
      {loading && !data ? (
        <Loading />
      ) : (
        data && (
          <>
            <p className="mt-6 text-[13px] text-charcoal">{data.total.toLocaleString("en-IN")} invitations</p>
            <Table head={["Couple", "Link", "Owner", "Design", "Status", "Views", "Updated", ""]} minWidth={980}>
              {data.invitations.map((r) => (
                <tr key={r._id}>
                  <th scope="row" className="font-semibold">
                    {r.names}
                  </th>
                  <td>
                    {r.status === "live" ? (
                      <Link href={`/invite/${r.slug}`} target="_blank" className="underline underline-offset-2">
                        {r.slug}
                      </Link>
                    ) : (
                      <span className="text-charcoal">{r.slug}</span>
                    )}
                  </td>
                  <td className="text-charcoal">{r.owner}</td>
                  <td className="text-charcoal">{r.templateId}</td>
                  <td>
                    {r.status === "live" ? <Pill tone="good">Published</Pill> : r.status === "expired" ? <Pill tone="bad">Expired</Pill> : <Pill>Draft</Pill>}{" "}
                    {r.paid && <Pill tone="warn">Paid</Pill>}
                  </td>
                  <td>{r.views.toLocaleString("en-IN")}</td>
                  <td className="whitespace-nowrap text-charcoal">{new Date(r.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td>
                  <td className="whitespace-nowrap text-right">
                    {r.status === "live" && (
                      <button type="button" className="btn btn-outline btn-sm mr-2" onClick={() => act(r, "unpublish")}>
                        Unpublish
                      </button>
                    )}
                    <button type="button" className="text-[12.5px] text-[#9A4A3F] hover:underline" onClick={() => act(r, "delete")}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </Table>
            <Pager page={data.page} pages={data.pages} onPage={setPage} />
          </>
        )
      )}
    </div>
  );
}
