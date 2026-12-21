"use client";

import { useState, type FormEvent } from "react";
import { Check, Loader2 } from "lucide-react";

interface RsvpFormProps {
  /** Slug of a published invitation; absent in previews */
  slug?: string;
  deadline?: string;
}

type Status = "idle" | "sending" | "done" | "error";

const LINE = "color-mix(in srgb, var(--c-ink) 18%, transparent)";

const fieldStyle = {
  background: "var(--c-surface)",
  color: "var(--c-ink)",
  border: `1px solid ${LINE}`,
  fontFamily: "var(--f-body)",
};

export default function RsvpForm({ slug, deadline }: RsvpFormProps) {
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [name, setName] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      attending,
      guestName: String(form.get("guestName") || ""),
      guestCount: attending === "yes" ? Number(form.get("guestCount") || 1) : 1,
      contact: String(form.get("contact") || ""),
      dietary: String(form.get("dietary") || ""),
      message: String(form.get("message") || ""),
      website: String(form.get("website") || ""),
    };
    if (!payload.guestName.trim()) {
      setError("Please tell us your name.");
      return;
    }
    setName(payload.guestName.trim().split(" ")[0]);
    setError("");

    if (!slug) {
      setStatus("done");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(`/api/public/invite/${encodeURIComponent(slug)}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "We couldn't save your reply. Please try again.");
      setStatus("done");
    } catch (err: unknown) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "We couldn't save your reply. Please try again.");
    }
  }

  if (status === "done") {
    return (
      <div className="fade-in mx-auto max-w-[440px] text-center" role="status">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full" style={{ border: "1px solid var(--c-accent)", color: "var(--c-accent)" }}>
          <Check size={22} />
        </span>
        <p className="mt-5 text-[26px]" style={{ fontFamily: "var(--f-heading)", color: "var(--c-ink)" }}>
          {attending === "yes" ? `Thank you${name ? `, ${name}` : ""}. We can't wait to see you.` : `Thank you${name ? `, ${name}` : ""}. You'll be missed.`}
        </p>
        <p className="mt-3 text-sm" style={{ color: "var(--c-muted)" }}>
          {slug ? "Your reply has been sent to the couple." : "This is a preview — replies are saved once the invitation is published."}
        </p>
      </div>
    );
  }

  const input = "w-full rounded-[6px] px-4 py-3 text-[15px] outline-none transition focus:ring-2 focus:ring-[color-mix(in_srgb,var(--c-accent)_35%,transparent)]";

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto grid max-w-[520px] gap-4" style={{ fontFamily: "var(--f-body)" }}>
      {deadline && (
        <p className="text-center text-sm" style={{ color: "var(--c-muted)" }}>
          Kindly reply by {deadline}
        </p>
      )}
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="sr-only">Will you attend?</legend>
        {(["yes", "no"] as const).map((v) => (
          <label
            key={v}
            className="cursor-pointer rounded-[6px] px-4 py-3 text-center text-[14px] font-medium transition"
            style={{
              ...fieldStyle,
              background: attending === v ? "var(--c-accent)" : "var(--c-surface)",
              color: attending === v ? "var(--c-on-accent)" : "var(--c-ink)",
              borderColor: attending === v ? "var(--c-accent)" : LINE,
            }}
          >
            <input type="radio" name="attending" value={v} checked={attending === v} onChange={() => setAttending(v)} className="sr-only" />
            {v === "yes" ? "Joyfully Accept" : "Regretfully Decline"}
          </label>
        ))}
      </fieldset>

      <label className="grid gap-1.5 text-[12.5px]" style={{ color: "var(--c-muted)" }}>
        Your name
        <input name="guestName" required maxLength={80} autoComplete="name" className={input} style={fieldStyle} />
      </label>

      {attending === "yes" && (
        <label className="grid gap-1.5 text-[12.5px]" style={{ color: "var(--c-muted)" }}>
          Number of guests, including you
          <select name="guestCount" defaultValue="1" className={input} style={fieldStyle}>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="grid gap-1.5 text-[12.5px]" style={{ color: "var(--c-muted)" }}>
        Phone or email
        <input name="contact" maxLength={120} autoComplete="tel" className={input} style={fieldStyle} />
      </label>

      {attending === "yes" && (
        <label className="grid gap-1.5 text-[12.5px]" style={{ color: "var(--c-muted)" }}>
          Dietary preferences
          <input name="dietary" maxLength={200} placeholder="Vegetarian, Jain, allergies…" className={input} style={fieldStyle} />
        </label>
      )}

      <label className="grid gap-1.5 text-[12.5px]" style={{ color: "var(--c-muted)" }}>
        A note for the couple
        <textarea name="message" rows={3} maxLength={600} className={input} style={fieldStyle} />
      </label>

      {/* Honeypot, hidden from people and assistive tech */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />

      {error && (
        <p role="alert" className="text-sm" style={{ color: "#9A4A3F" }}>
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-1 inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-8 text-[14px] font-semibold tracking-[0.04em] transition hover:opacity-90 disabled:opacity-60"
        style={{ background: "var(--c-ink)", color: "var(--c-bg)" }}
      >
        {status === "sending" && <Loader2 size={16} className="animate-spin" />}
        Send reply
      </button>
    </form>
  );
}
