"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Download, Loader2, Search } from "lucide-react";
import { coupleNames } from "@/lib/invite/resolve";
import { errorFrom, type InvitationSummary, type RsvpRow } from "./types";

type Filter = "all" | "yes" | "no";

function useInvitations() {
  const [items, setItems] = useState<InvitationSummary[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    fetch("/api/invitations", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(await errorFrom(res, "We couldn't load your invitations."));
        return (await res.json()) as { invitations: InvitationSummary[] };
      })
      .then((d) => alive && setItems(d.invitations))
      .catch((err: unknown) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "Loading failed.");
        setItems([]);
      });
    return () => {
      alive = false;
    };
  }, []);
  return { items, error };
}

export default function RsvpTable({ initialId }: { initialId?: string }) {
  const { items, error: listError } = useInvitations();
  const [chosen, setChosen] = useState<string | null>(null);
  const [rows, setRows] = useState<RsvpRow[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const selected = chosen ?? (items?.find((i) => i._id === initialId)?._id || items?.find((i) => i.rsvp.replies > 0)?._id || items?.[0]?._id || null);

  useEffect(() => {
    if (!selected) return;
    let alive = true;
    const ctrl = new AbortController();
    const t = window.setTimeout(() => {
      setRows(null);
      setError("");
      fetch(`/api/invitations/${selected}/rsvp`, { cache: "no-store", signal: ctrl.signal })
        .then(async (res) => {
          if (!res.ok) throw new Error(await errorFrom(res, "We couldn't load the responses."));
          return (await res.json()) as { rsvps: RsvpRow[] };
        })
        .then((d) => alive && setRows(d.rsvps))
        .catch((err: unknown) => {
          if (!alive || (err as Error)?.name === "AbortError") return;
          setError(err instanceof Error ? err.message : "Loading failed.");
          setRows([]);
        });
    }, 0);
    return () => {
      alive = false;
      ctrl.abort();
      window.clearTimeout(t);
    };
  }, [selected]);

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (rows ?? []).filter((r) => {
      if (filter !== "all" && r.attending !== filter) return false;
      if (!needle) return true;
      return [r.guestName, r.email, r.phone, r.message, r.dietary].some((v) => v?.toLowerCase().includes(needle));
    });
  }, [rows, q, filter]);

  const totals = useMemo(() => {
    const list = rows ?? [];
    const yes = list.filter((r) => r.attending === "yes");
    return { yes: yes.length, no: list.length - yes.length, guests: yes.reduce((n, r) => n + (r.guestCount || 0), 0) };
  }, [rows]);

  if (items === null) {
    return (
      <div className="grid place-items-center py-24">
        <Loader2 className="animate-spin text-charcoal" aria-label="Loading" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-[20px] border border-line bg-cream px-6 py-14 text-center">
        <p className="display text-[32px]">No invitations yet.</p>
        <p className="lede mt-2">Replies appear here once guests RSVP to a published invitation.</p>
        {listError && <p className="mt-3 text-[14px] text-[#9A4A3F]">{listError}</p>}
        <Link href="/create" className="btn mt-6">
          Create Your Invitation
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-4">
        <label className="min-w-[220px] flex-1 sm:max-w-[340px]">
          <span className="label">Invitation</span>
          <select className="field" value={selected ?? ""} onChange={(e) => setChosen(e.target.value)}>
            {items.map((i) => (
              <option key={i._id} value={i._id}>
                {coupleNames(i.partnerOne || "Untitled", i.partnerTwo)} · {i.rsvp.replies} {i.rsvp.replies === 1 ? "reply" : "replies"}
              </option>
            ))}
          </select>
        </label>
        <label className="relative min-w-[200px] flex-1">
          <span className="label">Search</span>
          <Search size={15} className="pointer-events-none absolute bottom-[15px] left-3.5 text-charcoal" aria-hidden="true" />
          <input className="field pl-10" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, contact or message" />
        </label>
        <div role="radiogroup" aria-label="Attendance" className="inline-flex rounded-full border border-line bg-cream p-1">
          {(
            [
              ["all", "All"],
              ["yes", "Attending"],
              ["no", "Declined"],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={filter === v}
              onClick={() => setFilter(v)}
              className="rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-charcoal aria-checked:bg-espresso aria-checked:text-ivory"
            >
              {l}
            </button>
          ))}
        </div>
        {selected && (
          <a href={`/api/invitations/${selected}/rsvp?format=csv`} className="btn btn-outline btn-sm" download>
            <Download size={14} aria-hidden="true" /> Export CSV
          </a>
        )}
      </div>

      <p className="mt-6 text-[14px] text-charcoal" aria-live="polite">
        <span className="font-semibold text-espresso">{totals.yes}</span> joyfully accepted ({totals.guests} guests) ·{" "}
        <span className="font-semibold text-espresso">{totals.no}</span> regretfully declined
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-[10px] border border-[#C9A6A0] bg-[#F7EEEB] px-4 py-3 text-[14px] text-[#7F3F35]">
          {error}
        </p>
      )}

      <div className="mt-4 overflow-x-auto rounded-[16px] border border-line bg-cream">
        <table className="w-full min-w-[820px] text-left text-[14px]">
          <caption className="sr-only">RSVP responses</caption>
          <thead className="border-b border-line text-[12px] uppercase tracking-[0.12em] text-charcoal">
            <tr>
              {["Guest name", "Attendance", "Guests", "Contact", "Message", "Submitted"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows === null ? (
              <tr>
                <td colSpan={6} className="px-4 py-14 text-center">
                  <Loader2 className="mx-auto animate-spin text-charcoal" aria-label="Loading responses" />
                </td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-14 text-center text-charcoal">
                  {rows.length === 0 ? "No replies yet. Share your invitation link to start collecting RSVPs." : "No responses match your search."}
                </td>
              </tr>
            ) : (
              visible.map((r) => (
                <tr key={r._id} className="border-b border-line align-top last:border-0">
                  <th scope="row" className="px-4 py-3.5 font-semibold text-espresso">
                    {r.guestName}
                  </th>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${r.attending === "yes" ? "bg-[#E4E6DC] text-[#3F5A45]" : "bg-[#F1E4E1] text-[#8E4A40]"}`}>
                      {r.attending === "yes" ? "Attending" : "Declined"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">{r.attending === "yes" ? r.guestCount : "—"}</td>
                  <td className="px-4 py-3.5 text-charcoal">
                    {[r.phone, r.email].filter(Boolean).join(" · ") || "—"}
                    {r.dietary && <span className="mt-1 block text-[12.5px]">Dietary: {r.dietary}</span>}
                  </td>
                  <td className="max-w-[300px] px-4 py-3.5 text-charcoal">{r.message || "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-charcoal">
                    {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
