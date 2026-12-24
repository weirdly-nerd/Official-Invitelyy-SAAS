"use client";

import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import type { InvitationContent } from "@/lib/invite/types";
import { SAMPLE_PHOTOS } from "@/lib/invite/sample";
import ImageField, { uploadImage } from "./ImageField";

interface StepCoupleProps {
  content: InvitationContent;
  update: (patch: Partial<InvitationContent>) => void;
  signedIn: boolean;
  /** Interactive designs show names in the couple's own script, and have no monogram or photo framing */
  isInteractive?: boolean;
}

const SAMPLES = [SAMPLE_PHOTOS.field, SAMPLE_PHOTOS.lakeside, SAMPLE_PHOTOS.mandap];
const MAX_GALLERY = 24;

function GalleryField({ value, onChange, signedIn }: { value: string[]; onChange: (v: string[]) => void; signedIn: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const list = Array.from(files).slice(0, MAX_GALLERY - value.length);
    setBusy(list.length);
    const added: string[] = [];
    for (const file of list) {
      try {
        added.push(await uploadImage(file));
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Some photos failed to upload.");
      }
      setBusy((b) => b - 1);
    }
    onChange([...value, ...added]);
    if (input.current) input.current.value = "";
  }

  return (
    <div>
      <p className="label">Gallery ({value.length}/{MAX_GALLERY})</p>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {value.map((src, i) => (
          <li key={`${src}-${i}`} className="group relative aspect-square overflow-hidden rounded-[8px] bg-beige">
            <Image src={src} alt={`Gallery photo ${i + 1}`} fill sizes="96px" className="photo-warm object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-ivory/90 text-espresso opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
              aria-label={`Remove gallery photo ${i + 1}`}
            >
              <X size={14} />
            </button>
          </li>
        ))}
        {value.length < MAX_GALLERY && (
          <li>
            {signedIn ? (
              <button
                type="button"
                onClick={() => input.current?.click()}
                disabled={busy > 0}
                className="grid aspect-square w-full place-items-center rounded-[8px] border border-dashed text-charcoal transition hover:border-espresso hover:text-espresso"
                style={{ borderColor: "var(--line-strong)" }}
              >
                {busy > 0 ? <span className="text-[11px]">{busy} left…</span> : <ImagePlus size={20} aria-label="Add photos" />}
              </button>
            ) : null}
          </li>
        )}
      </ul>
      {!signedIn && (
        <p className="mt-2 text-[12.5px] text-charcoal">
          Sign in to upload your own photographs.{" "}
          <button type="button" className="underline underline-offset-2" onClick={() => onChange(Array.from(new Set([...value, ...Object.values(SAMPLE_PHOTOS)])).slice(0, MAX_GALLERY))}>
            Use sample photographs for now
          </button>
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-[12.5px] text-[#9A4A3F]">
          {error}
        </p>
      )}
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" tabIndex={-1} onChange={(e) => onFiles(e.target.files)} />
    </div>
  );
}

export default function StepCouple({ content, update, signedIn, isInteractive }: StepCoupleProps) {
  const text = (key: keyof InvitationContent, label: string, opts: { placeholder?: string; max?: number; area?: boolean; hint?: string } = {}) => (
    <label className={opts.area ? "sm:col-span-2" : ""}>
      <span className="label">{label}</span>
      {opts.area ? (
        <textarea
          className="field"
          value={String(content[key] ?? "")}
          maxLength={opts.max}
          placeholder={opts.placeholder}
          onChange={(e) => update({ [key]: e.target.value } as Partial<InvitationContent>)}
        />
      ) : (
        <input
          className="field"
          value={String(content[key] ?? "")}
          maxLength={opts.max}
          placeholder={opts.placeholder}
          onChange={(e) => update({ [key]: e.target.value } as Partial<InvitationContent>)}
        />
      )}
      {opts.hint && <span className="mt-1.5 block text-[12px] text-charcoal/75">{opts.hint}</span>}
    </label>
  );

  return (
    <div className="grid gap-10">
      <section className="grid gap-5 sm:grid-cols-2" aria-label="Names">
        {text("partnerOne", "Partner one name", { placeholder: "Riya", max: 60 })}
        {text("partnerTwo", "Partner two name", { placeholder: "Aryan", max: 60 })}
        {isInteractive && text("partnerOneLocal", "Partner one, in your own script (optional)", { placeholder: "रिया", max: 60, hint: "Most of these designs show them. Fill in both." })}
        {isInteractive && text("partnerTwoLocal", "Partner two, in your own script (optional)", { placeholder: "आर्यन", max: 60 })}
        <label>
          <span className="label">Main date</span>
          <input type="date" className="field" value={content.weddingDate} onChange={(e) => update({ weddingDate: e.target.value })} />
          <span className="mt-1.5 block text-[12px] text-charcoal/75">Used for the countdown and your share preview.</span>
        </label>
        {!isInteractive && text("monogram", "Monogram (optional)", { placeholder: "R&A", max: 6, hint: "Up to six characters; shown on monogram designs." })}
      </section>

      <section className="grid gap-6 sm:grid-cols-2" aria-label="Photograph">
        <ImageField
          label="Couple photograph"
          value={content.couplePhoto}
          onChange={(url) => update({ couplePhoto: url })}
          signedIn={signedIn}
          samples={SAMPLES}
          hint={isInteractive ? "A portrait works best. It comes first in your photographs." : "A portrait works best. Adjust its framing in the Design step."}
        />
      </section>

      <section className="grid gap-5 sm:grid-cols-2" aria-label="Families and message">
        {text("partnerOneFamily", "Family names — partner one", { placeholder: "Daughter of Mrs. Neha & Mr. Sanjay Mehta", max: 160 })}
        {text("partnerTwoFamily", "Family names — partner two", { placeholder: "Son of Mrs. Kavita & Mr. Rajiv Malhotra", max: 160 })}
        {text("invitationMessage", "Invitation message", { area: true, max: 400 })}
        {text("story", "Your story (optional)", { area: true, max: 1500, placeholder: "How you met, the proposal, the little things…" })}
        {text("personalMessage", "A note for your guests", { area: true, max: 800 })}
        {text("hashtag", "Wedding hashtag (optional)", { placeholder: "#RiyaWedsAryan", max: 40 })}
      </section>

      <GalleryField value={content.gallery} onChange={(gallery) => update({ gallery })} signedIn={signedIn} />
    </div>
  );
}
