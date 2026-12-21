"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertCircle, Check, Globe2, Loader2, Lock } from "lucide-react";
import { startCheckout } from "@/lib/checkout";
import { coupleNames, formatLongDate } from "@/lib/invite/resolve";
import { missingForPublish, suggestSlug } from "@/lib/invite/builder";
import type { InvitationContent, TemplateConfig } from "@/lib/invite/types";
import { OCCASION_LABELS } from "@/lib/invite/types";
import SharePanel from "./SharePanel";

interface StepPublishProps {
  content: InvitationContent;
  template: TemplateConfig;
  invitationId: string | null;
  currentSlug?: string;
  isLive: boolean;
  signedIn: boolean;
  user?: { name: string; email: string } | null;
  ensureSaved: () => Promise<string | null>;
  onPublished: (slug: string) => void;
  appUrl: string;
  priceInr: number;
}

type Availability = { state: "idle" | "checking" | "ok" | "taken"; reason?: string };

export default function StepPublish(props: StepPublishProps) {
  const { content, template, invitationId, currentSlug, isLive, signedIn, user, ensureSaved, onPublished, appUrl, priceInr } = props;
  const [slug, setSlug] = useState(() => (currentSlug && !currentSlug.startsWith("draft-") ? currentSlug : suggestSlug(content.partnerOne, content.partnerTwo)));
  const [visibility, setVisibility] = useState<"unlisted" | "public">("unlisted");
  const [avail, setAvail] = useState<Availability>({ state: "idle" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [needsPayment, setNeedsPayment] = useState(false);
  const [published, setPublished] = useState<string | null>(isLive && currentSlug ? currentSlug : null);
  const missing = missingForPublish(content);
  const names = coupleNames(content.partnerOne, content.partnerTwo);

  useEffect(() => {
    if (!signedIn || !slug) return;
    const ctrl = new AbortController();
    const t = window.setTimeout(async () => {
      setAvail({ state: "checking" });
      try {
        const q = new URLSearchParams({ slug, ...(invitationId ? { exclude: invitationId } : {}) });
        const res = await fetch(`/api/invitations/check-slug?${q}`, { signal: ctrl.signal });
        const data = (await res.json()) as { available?: boolean; reason?: string };
        setAvail(data.available ? { state: "ok" } : { state: "taken", reason: data.reason ?? "That link isn't available." });
      } catch (err: unknown) {
        if ((err as Error)?.name !== "AbortError") setAvail({ state: "idle" });
      }
    }, 400);
    return () => {
      ctrl.abort();
      window.clearTimeout(t);
    };
  }, [slug, signedIn, invitationId]);

  async function publish() {
    setError("");
    setBusy(true);
    try {
      const id = await ensureSaved();
      if (!id) throw new Error("We couldn't save your invitation. Please try again.");
      const res = await fetch(`/api/invitations/${id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, visibility }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; slug?: string; paymentRequired?: boolean };
      if (res.status === 402 && data.paymentRequired) {
        setNeedsPayment(true);
        return;
      }
      if (!res.ok || !data.slug) throw new Error(data.error || "Publishing failed. Please try again.");
      setNeedsPayment(false);
      setPublished(data.slug);
      onPublished(data.slug);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Publishing failed.");
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    const id = await ensureSaved();
    if (!id) return;
    setBusy(true);
    await startCheckout({
      invitationId: id,
      userName: user?.name,
      userEmail: user?.email,
      onSuccess: () => {
        setBusy(false);
        void publish();
      },
      onError: (msg) => {
        setBusy(false);
        setError(msg);
      },
      onDismiss: () => setBusy(false),
    });
  }

  if (published) {
    return (
      <div className="grid gap-8">
        <div className="rounded-[18px] bg-espresso p-8 text-ivory">
          <p className="eyebrow text-champagne">It&apos;s live</p>
          <p className="display mt-3 text-[clamp(32px,5vw,48px)]">Your invitation is ready to share.</p>
          <p className="mt-3 text-[15px] text-champagne/80">Edit it any time — the link stays the same and updates for everyone.</p>
        </div>
        <SharePanel url={`${appUrl}/invite/${published}`} names={names} />
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard" className="btn btn-outline">
            Go to your dashboard
          </Link>
          <button type="button" className="btn btn-outline" onClick={() => setPublished(null)}>
            Change link or visibility
          </button>
        </div>
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="rounded-[18px] border border-line bg-cream p-8">
        <p className="display text-[32px]">Save your invitation to publish it.</p>
        <p className="mt-3 max-w-[52ch] text-[15px] text-charcoal">
          Your design is kept on this device. Sign in or create a free account and we&apos;ll bring you straight back here to choose your link.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/login?next=/create" className="btn">
            Sign in to publish
          </Link>
          <Link href="/register?next=/create" className="btn btn-outline">
            Create an account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8">
      {missing.length > 0 && (
        <div role="alert" className="flex gap-3 rounded-[14px] border border-[#C9A6A0] bg-[#F7EEEB] p-5 text-[14px]">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#9A4A3F]" aria-hidden="true" />
          <div>
            <p className="font-semibold">A few details are still missing:</p>
            <ul className="mt-1 list-disc pl-5 text-charcoal">
              {missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="slug" className="label">
          Your invitation link
        </label>
        <div className="flex items-stretch overflow-hidden rounded-[10px] border bg-cream focus-within:border-gold focus-within:ring-[3px] focus-within:ring-gold/20" style={{ borderColor: "var(--line-strong)" }}>
          <span className="hidden items-center border-r border-line bg-beige/70 px-3 text-[13.5px] text-charcoal sm:flex">{appUrl.replace(/^https?:\/\//, "")}/invite/</span>
          <input
            id="slug"
            className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[15px] outline-none"
            value={slug}
            maxLength={60}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-{2,}/g, "-"))}
            aria-describedby="slug-status"
          />
        </div>
        <p id="slug-status" className="mt-2 flex items-center gap-1.5 text-[13px]" aria-live="polite">
          {avail.state === "checking" && (
            <>
              <Loader2 size={13} className="animate-spin" aria-hidden="true" /> Checking…
            </>
          )}
          {avail.state === "ok" && (
            <span className="flex items-center gap-1.5 text-[#4F6B4F]">
              <Check size={13} aria-hidden="true" /> Available
            </span>
          )}
          {avail.state === "taken" && <span className="text-[#9A4A3F]">{avail.reason}</span>}
        </p>
      </div>

      <fieldset>
        <legend className="label">Who can find it?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["unlisted", Lock, "Only people with the link", "Hidden from search engines. Recommended."],
              ["public", Globe2, "Public", "May appear in search results for your names."],
            ] as const
          ).map(([v, Icon, title, note]) => (
            <label key={v} className="flex cursor-pointer gap-3 rounded-[14px] border border-line bg-cream p-4 transition has-[:checked]:border-espresso has-[:checked]:bg-ivory">
              <input type="radio" name="visibility" value={v} checked={visibility === v} onChange={() => setVisibility(v)} className="mt-1 accent-[#352B27]" />
              <span>
                <span className="flex items-center gap-1.5 text-[14.5px] font-semibold">
                  <Icon size={14} aria-hidden="true" /> {title}
                </span>
                <span className="mt-0.5 block text-[13px] text-charcoal">{note}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="rounded-[14px] border border-line bg-cream p-5">
        <p className="label">Please confirm</p>
        <dl className="grid gap-2 text-[14px] sm:grid-cols-2">
          {[
            ["Occasion", OCCASION_LABELS[content.occasion]],
            ["Couple", names],
            ["Date", formatLongDate(content.weddingDate) || "—"],
            ["Events", `${content.events.filter((e) => e.name.trim()).length}`],
            ["Design", template.name],
            ["RSVP", content.showRsvp ? "Collecting replies" : "Off"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-line py-1.5">
              <dt className="text-charcoal">{k}</dt>
              <dd className="text-right text-espresso">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {needsPayment && (
        <div className="rounded-[14px] border border-gold/60 bg-champagne/40 p-5">
          <p className="font-serif text-[22px]">One last step</p>
          <p className="mt-1 text-[14px] text-charcoal">
            Publishing is a one-time ₹{priceInr.toLocaleString("en-IN")} per invitation — unlimited guests, edits and RSVPs.
          </p>
          <button type="button" className="btn mt-4" onClick={pay} disabled={busy}>
            {busy && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
            Pay ₹{priceInr.toLocaleString("en-IN")} and publish
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-[14px] text-[#9A4A3F]">
          {error}
        </p>
      )}

      {!needsPayment && (
        <button type="button" className="btn justify-self-start" onClick={publish} disabled={busy || missing.length > 0 || avail.state === "taken" || slug.length < 3}>
          {busy && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
          {isLive ? "Update link & settings" : "Publish invitation"}
        </button>
      )}
    </div>
  );
}
