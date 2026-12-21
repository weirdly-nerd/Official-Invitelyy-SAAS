"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Copy, Eye, EyeOff, MessagesSquare, MoreHorizontal, PenLine, Share2, Trash2, Users } from "lucide-react";
import TemplateCover from "@/components/invite/TemplateCover";
import { blankContent } from "@/lib/invite/builder";
import { coupleNames, formatLongDate } from "@/lib/invite/resolve";
import type { TemplateConfig } from "@/lib/invite/types";
import type { InvitationSummary } from "./types";

export type CardAction = "share" | "duplicate" | "unpublish" | "delete";

interface InvitationCardProps {
  invitation: InvitationSummary;
  template?: TemplateConfig;
  busy: boolean;
  onAction: (action: CardAction, inv: InvitationSummary) => void;
}

const STATUS: Record<string, { label: string; cls: string }> = {
  live: { label: "Published", cls: "bg-[#E4E6DC] text-[#3F5A45]" },
  draft: { label: "Draft", cls: "bg-beige text-charcoal" },
  expired: { label: "Expired", cls: "bg-[#F1E4E1] text-[#8E4A40]" },
};

export default function InvitationCard({ invitation: inv, template, busy, onAction }: InvitationCardProps) {
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const live = inv.status === "live";
  const names = coupleNames(inv.partnerOne || "Untitled", inv.partnerTwo);
  const status = STATUS[inv.status] ?? STATUS.draft;
  const previewHref = live ? `/invite/${inv.slug}` : `/create?id=${inv._id}&step=preview`;

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menu]);

  const cover = template ? (
    <TemplateCover
      template={template}
      content={{
        ...blankContent(template.id, inv.occasion),
        partnerOne: inv.partnerOne || "Your",
        partnerTwo: inv.partnerTwo || "Names",
        weddingDate: inv.weddingDate,
        couplePhoto: inv.couplePhoto || undefined,
      }}
    />
  ) : (
    <div className="paper grid aspect-[400/560] place-items-center p-6 text-center">
      <p className="font-serif text-[28px] leading-tight">{names}</p>
    </div>
  );

  const item = "flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-[13.5px] text-espresso hover:bg-beige";

  return (
    <article className={`group flex flex-col overflow-hidden rounded-[20px] border border-line bg-cream transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)] ${busy ? "opacity-60" : ""}`} aria-busy={busy}>
      <Link href={`/create?id=${inv._id}&step=couple`} className="relative block overflow-hidden border-b border-line bg-beige" tabIndex={-1} aria-hidden="true">
        <div className="mx-auto w-[62%] translate-y-6 overflow-hidden rounded-t-[4px] shadow-[0_20px_40px_-24px_rgba(36,28,25,.5)] transition-transform duration-300 ease-out group-hover:translate-y-4">
          {cover}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="display truncate text-[21px] tracking-[-0.02em]">{names}</h3>
            <p className="mt-0.5 text-[13px] text-charcoal">{formatLongDate(inv.weddingDate) || "Date to be added"}</p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${status.cls}`}>{status.label}</span>
        </div>

        <dl className="mt-4 flex gap-5 text-[13px] text-charcoal">
          <div className="flex items-center gap-1.5">
            <dt>
              <Eye size={14} aria-label="Views" />
            </dt>
            <dd>{inv.views.toLocaleString("en-IN")}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <dt>
              <MessagesSquare size={14} aria-label="RSVP replies" />
            </dt>
            <dd>
              {inv.rsvp.replies} {inv.rsvp.replies === 1 ? "reply" : "replies"}
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <dt>
              <Users size={14} aria-label="Guests attending" />
            </dt>
            <dd>{inv.rsvp.guests} attending</dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <Link href={`/create?id=${inv._id}&step=couple`} className="btn btn-sm">
            <PenLine size={13} aria-hidden="true" /> Edit
          </Link>
          <Link href={previewHref} target={live ? "_blank" : undefined} className="btn btn-outline btn-sm">
            <Eye size={13} aria-hidden="true" /> Preview
          </Link>
          {live ? (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onAction("share", inv)}>
              <Share2 size={13} aria-hidden="true" /> Share
            </button>
          ) : (
            <Link href={`/create?id=${inv._id}&step=publish`} className="btn btn-outline btn-sm">
              Publish
            </Link>
          )}
          <div className="relative ml-auto" ref={menuRef}>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full text-charcoal transition active:scale-95 hover:bg-beige"
              aria-label={`More actions for ${names}`}
              aria-expanded={menu}
              aria-haspopup="menu"
              onClick={() => setMenu((m) => !m)}
              disabled={busy}
            >
              <MoreHorizontal size={17} />
            </button>
            {menu && (
              <div role="menu" className="fade-in absolute bottom-11 right-0 z-20 w-[190px] rounded-[12px] border border-line bg-ivory p-1.5 shadow-[0_20px_40px_-20px_rgba(36,28,25,.35)]">
                <button role="menuitem" type="button" className={item} onClick={() => (setMenu(false), onAction("duplicate", inv))}>
                  <Copy size={14} aria-hidden="true" /> Duplicate
                </button>
                {live && (
                  <button role="menuitem" type="button" className={item} onClick={() => (setMenu(false), onAction("unpublish", inv))}>
                    <EyeOff size={14} aria-hidden="true" /> Unpublish
                  </button>
                )}
                <button role="menuitem" type="button" className={`${item} text-[#9A4A3F]`} onClick={() => (setMenu(false), onAction("delete", inv))}>
                  <Trash2 size={14} aria-hidden="true" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
