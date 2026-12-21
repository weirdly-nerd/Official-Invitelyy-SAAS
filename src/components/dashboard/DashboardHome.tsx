"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, Loader2, Plus } from "lucide-react";
import SharePanel from "@/components/builder/SharePanel";
import { useAuth } from "@/context/AuthContext";
import { coupleNames } from "@/lib/invite/resolve";
import type { TemplateConfig } from "@/lib/invite/types";
import Dialog from "./Dialog";
import InvitationCard, { type CardAction } from "./InvitationCard";
import { errorFrom, type InvitationSummary } from "./types";

interface DashboardHomeProps {
  templates: TemplateConfig[];
  appUrl: string;
}

type Pending = { action: "share" | "unpublish" | "delete"; inv: InvitationSummary } | null;

export default function DashboardHome({ templates, appUrl }: DashboardHomeProps) {
  const { user } = useAuth();
  const [items, setItems] = useState<InvitationSummary[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/invitations", { cache: "no-store" });
      if (!res.ok) throw new Error(await errorFrom(res, "We couldn't load your invitations."));
      const data = (await res.json()) as { invitations: InvitationSummary[] };
      setItems(data.invitations);
      setError("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "We couldn't load your invitations.");
      setItems((i) => i ?? []);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(id);
  }, [load]);

  const stats = useMemo(() => {
    const list = items ?? [];
    return [
      ["Invitations", list.length],
      ["Published", list.filter((i) => i.status === "live").length],
      ["Total views", list.reduce((n, i) => n + i.views, 0)],
      ["RSVP responses", list.reduce((n, i) => n + i.rsvp.replies, 0)],
    ] as const;
  }, [items]);

  async function run(inv: InvitationSummary, req: () => Promise<Response>, done: string) {
    setBusyId(inv._id);
    setNotice("");
    try {
      const res = await req();
      if (!res.ok) throw new Error(await errorFrom(res, "That didn't work. Please try again."));
      setNotice(done);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "That didn't work.");
    } finally {
      setBusyId(null);
      setPending(null);
    }
  }

  function onAction(action: CardAction, inv: InvitationSummary) {
    if (action === "duplicate") {
      void run(inv, () => fetch(`/api/invitations/${inv._id}/duplicate`, { method: "POST" }), "Invitation duplicated as a new draft.");
      return;
    }
    setPending({ action, inv });
  }

  const byId = useMemo(() => new Map(templates.map((t) => [t.id, t])), [templates]);
  const firstName = user?.name?.split(" ")[0];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Your invitations</p>
          <h1 className="display mt-2.5 text-[clamp(32px,4vw,46px)] tracking-[-0.025em]">{firstName ? `Hello, ${firstName}.` : "Hello."}</h1>
        </div>
        <Link href="/create" className="btn">
          <Plus size={15} aria-hidden="true" /> Create New Invitation
        </Link>
      </div>

      <dl className="mt-10 grid grid-cols-2 overflow-hidden rounded-[16px] border border-line lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="-mb-px -mr-px border-b border-r border-line bg-cream px-6 py-5">
            <dt className="text-[12.5px] font-medium text-charcoal">{label}</dt>
            <dd className="mt-2 font-sans text-[32px] font-semibold leading-none tracking-[-0.025em] tabular-nums text-espresso">{items ? value.toLocaleString("en-IN") : "—"}</dd>
          </div>
        ))}
      </dl>

      <div aria-live="polite" className="mt-6 min-h-[1px]">
        {notice && <p className="rounded-[10px] bg-[#E4E6DC] px-4 py-3 text-[14px] text-[#3F5A45]">{notice}</p>}
        {error && (
          <p role="alert" className="rounded-[10px] border border-[#C9A6A0] bg-[#F7EEEB] px-4 py-3 text-[14px] text-[#7F3F35]">
            {error}
          </p>
        )}
      </div>

      {items === null ? (
        <div className="grid place-items-center py-24">
          <Loader2 className="animate-spin text-charcoal" aria-label="Loading invitations" />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-[20px] border border-dashed bg-cream px-6 py-16 text-center" style={{ borderColor: "var(--line-strong)" }}>
          <p className="display text-[36px]">Your first invitation starts here.</p>
          <p className="lede mx-auto mt-3 max-w-[440px]">Choose a design, add your details and share one beautiful link with everyone you love.</p>
          <Link href="/create" className="btn mt-8">
            Create Your Invitation <ArrowRight size={15} className="arrow" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((inv) => (
            <li key={inv._id}>
              <InvitationCard invitation={inv} template={byId.get(inv.templateId)} busy={busyId === inv._id} onAction={onAction} />
            </li>
          ))}
        </ul>
      )}

      {pending?.action === "share" && (
        <Dialog title="Share your invitation" onClose={() => setPending(null)} wide>
          <SharePanel url={`${appUrl}/invite/${pending.inv.slug}`} names={coupleNames(pending.inv.partnerOne, pending.inv.partnerTwo)} />
        </Dialog>
      )}

      {pending?.action === "unpublish" && (
        <Dialog title="Unpublish this invitation?" onClose={() => setPending(null)}>
          <p className="text-[15px] text-charcoal">Guests who open the link will see a &ldquo;not found&rdquo; page until you publish again. Your RSVPs and details are kept.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPending(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-sm"
              disabled={busyId !== null}
              onClick={() => run(pending.inv, () => fetch(`/api/invitations/${pending.inv._id}/publish`, { method: "DELETE" }), "Invitation unpublished.")}
            >
              Unpublish
            </button>
          </div>
        </Dialog>
      )}

      {pending?.action === "delete" && (
        <Dialog title="Delete this invitation?" onClose={() => setPending(null)}>
          <p className="text-[15px] text-charcoal">
            This permanently deletes <strong className="text-espresso">{coupleNames(pending.inv.partnerOne || "Untitled", pending.inv.partnerTwo)}</strong>, its link and all{" "}
            {pending.inv.rsvp.replies} RSVP {pending.inv.rsvp.replies === 1 ? "reply" : "replies"}. This can&apos;t be undone.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPending(null)}>
              Keep it
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: "#8E4A40" }}
              disabled={busyId !== null}
              onClick={() => run(pending.inv, () => fetch(`/api/invitations/${pending.inv._id}`, { method: "DELETE" }), "Invitation deleted.")}
            >
              Delete permanently
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
