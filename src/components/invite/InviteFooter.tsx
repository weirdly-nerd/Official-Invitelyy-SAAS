"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Share2 } from "lucide-react";

interface InviteFooterProps {
  names: string;
  date: string;
  preview?: boolean;
}

/** Couple names, date, a share button and quiet platform branding. */
export default function InviteFooter({ names, date, preview }: InviteFooterProps) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    const title = `${names} — you're invited`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // The guest closed the share sheet; nothing to do.
    }
  }

  return (
    <footer
      className="px-6 pb-12 pt-10 text-center"
      style={{ fontFamily: "var(--f-body)", color: "var(--c-muted)", borderTop: "1px solid color-mix(in srgb, var(--c-ink) 10%, transparent)" }}
    >
      <p style={{ fontFamily: "var(--f-heading)", fontSize: 22, color: "var(--c-ink)" }}>{names}</p>
      {date && <p className="mt-1 text-[13px] tracking-[0.12em]">{date}</p>}
      {!preview && (
        <button
          type="button"
          onClick={share}
          className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 text-[13px] font-semibold transition hover:opacity-80"
          style={{ border: "1px solid color-mix(in srgb, var(--c-ink) 25%, transparent)", color: "var(--c-ink)" }}
        >
          {copied ? <Check size={14} aria-hidden="true" /> : <Share2 size={14} aria-hidden="true" />}
          {copied ? "Link copied" : "Share invitation"}
        </button>
      )}
      <p className="mt-8 text-[10.5px] uppercase tracking-[0.24em]">
        {preview ? (
          "Preview"
        ) : (
          <Link href="/" className="hover:underline">
            Made with Invitelyy
          </Link>
        )}
      </p>
    </footer>
  );
}
