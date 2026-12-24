"use client";

import { useState, type FormEvent } from "react";
import { Flag, X } from "lucide-react";

const REASONS = [
  ["inappropriate", "Inappropriate content"],
  ["spam", "Spam or scam"],
  ["impersonation", "Impersonating someone"],
  ["other", "Something else"],
] as const;

interface ReportDialogProps {
  slug: string;
  onClose: () => void;
}

export function ReportDialog({ slug, onClose }: ReportDialogProps) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch(`/api/public/invite/${encodeURIComponent(slug)}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: form.get("reason"), details: String(form.get("details") || "") }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Couldn't send the report.");
      setState("sent");
    } catch (err: unknown) {
      setState("error");
      setError(err instanceof Error ? err.message : "Couldn't send the report.");
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="report-title" className="fade-in fixed inset-0 z-[90] grid place-items-center bg-[rgba(36,28,25,.55)] p-4" onClick={onClose}>
      <div className="card w-full max-w-[420px] p-6 text-left font-sans text-espresso" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <h2 id="report-title" className="display text-[26px]">
            Report this invitation
          </h2>
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full hover:bg-beige" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {state === "sent" ? (
          <p className="mt-4 text-[15px] text-charcoal">Thank you. Our team will review it within one working day.</p>
        ) : (
          <form onSubmit={submit} className="mt-4 grid gap-4">
            <fieldset className="grid gap-2">
              <legend className="label">Reason</legend>
              {REASONS.map(([value, label], i) => (
                <label key={value} className="flex items-center gap-2 text-[14px]">
                  <input type="radio" name="reason" value={value} defaultChecked={i === 0} className="accent-[#352B27]" />
                  {label}
                </label>
              ))}
            </fieldset>
            <label>
              <span className="label">Details (optional)</span>
              <textarea name="details" maxLength={1000} className="field" />
            </label>
            {state === "error" && (
              <p role="alert" className="text-sm text-[#9A4A3F]">
                {error}
              </p>
            )}
            <button type="submit" className="btn" disabled={state === "sending"}>
              {state === "sending" ? "Sending…" : "Send report"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ReportLink({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.08em] opacity-50 transition hover:opacity-90"
      >
        <Flag size={11} aria-hidden="true" /> Report this invitation
      </button>
      {open && <ReportDialog slug={slug} onClose={() => setOpen(false)} />}
    </>
  );
}
