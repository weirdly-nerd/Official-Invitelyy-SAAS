"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { AdminHeader, Loading, Notice, Pager, Pill, Table } from "@/components/admin/AdminUi";
import { adminSend, useAdminData } from "@/components/admin/useAdminData";
import { useAuth } from "@/context/AuthContext";

interface Row {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isAdmin: boolean;
  suspended: boolean;
  createdAt: string;
  invitations: number;
}

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useAdminData<{ users: Row[]; total: number; page: number; pages: number }>(
    `/api/admin/users?q=${encodeURIComponent(query)}&page=${page}`
  );
  const [msg, setMsg] = useState({ error: "", ok: "" });
  const [busy, setBusy] = useState<string | null>(null);

  async function patch(u: Row, body: { role?: Row["role"]; suspended?: boolean }, ok: string) {
    setBusy(u._id);
    const err = await adminSend(`/api/admin/users/${u._id}`, "PATCH", body);
    setMsg({ error: err, ok: err ? "" : ok });
    setBusy(null);
    if (!err) await reload();
  }

  return (
    <div>
      <AdminHeader eyebrow="People" title="Users">
        <form
          role="search"
          className="relative w-full sm:w-[320px]"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setQuery(q);
          }}
        >
          <label htmlFor="user-q" className="sr-only">
            Search users
          </label>
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal" aria-hidden="true" />
          <input id="user-q" type="search" className="field pl-10" placeholder="Name or email, then Enter" value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
      </AdminHeader>
      <Notice error={msg.error || error} ok={msg.ok} />
      {loading && !data ? (
        <Loading />
      ) : (
        data && (
          <>
            <p className="mt-6 text-[13px] text-charcoal">{data.total.toLocaleString("en-IN")} accounts</p>
            <Table head={["Name", "Email", "Joined", "Invitations", "Role", "Status", ""]} minWidth={880}>
              {data.users.map((u) => {
                const self = u._id === me?._id;
                return (
                  <tr key={u._id} aria-busy={busy === u._id}>
                    <th scope="row" className="font-semibold">
                      {u.name}
                    </th>
                    <td className="text-charcoal">{u.email}</td>
                    <td className="whitespace-nowrap text-charcoal">{new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td>{u.invitations}</td>
                    <td>
                      {u.isAdmin ? <Pill tone="warn">{u.role === "admin" ? "Admin" : "Admin (env)"}</Pill> : <Pill>User</Pill>}
                    </td>
                    <td>{u.suspended ? <Pill tone="bad">Suspended</Pill> : <Pill tone="good">Active</Pill>}</td>
                    <td className="whitespace-nowrap text-right">
                      {!self && (
                        <span className="inline-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            disabled={busy !== null}
                            onClick={() => patch(u, { role: u.role === "admin" ? "user" : "admin" }, u.role === "admin" ? `${u.name} is no longer an admin.` : `${u.name} is now an admin.`)}
                          >
                            {u.role === "admin" ? "Remove admin" : "Make admin"}
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            disabled={busy !== null}
                            onClick={() => patch(u, { suspended: !u.suspended }, u.suspended ? `${u.name} was reinstated.` : `${u.name} was suspended.`)}
                          >
                            {u.suspended ? "Reinstate" : "Suspend"}
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </Table>
            <Pager page={data.page} pages={data.pages} onPage={setPage} />
          </>
        )
      )}
    </div>
  );
}
