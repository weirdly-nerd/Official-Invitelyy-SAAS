"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";

const MAX = 10 * 1024 * 1024;

interface UploadResult {
  url?: string;
  error?: string;
}

export async function uploadImage(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error("Please choose a JPG, PNG, WebP or GIF image.");
  if (file.size > MAX) throw new Error("Photos must be under 10 MB.");
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as UploadResult;
  if (res.status === 401) throw new Error("Please sign in to upload photographs.");
  if (!res.ok || !data.url) throw new Error(data.error || "Upload failed. Please try again.");
  return data.url;
}

interface ImageFieldProps {
  label: string;
  hint?: string;
  value?: string;
  onChange: (url: string) => void;
  signedIn: boolean;
  /** Offered when the couple has no photograph to hand yet */
  samples?: string[];
  aspect?: string;
}

export default function ImageField({ label, hint, value, onChange, signedIn, samples = [], aspect = "4 / 5" }: ImageFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      onChange(await uploadImage(file));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <p className="label">{label}</p>
      <div className="flex items-start gap-4">
        <div className="relative w-[104px] shrink-0 overflow-hidden rounded-[10px] border border-line bg-beige" style={{ aspectRatio: aspect }}>
          {value ? (
            <Image src={value} alt="" fill sizes="104px" className="photo-warm object-cover" />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-charcoal/50">
              <ImagePlus size={22} aria-hidden="true" />
            </span>
          )}
          {busy && (
            <span className="absolute inset-0 grid place-items-center bg-ivory/70">
              <Loader2 size={20} className="animate-spin" aria-label="Uploading" />
            </span>
          )}
        </div>
        <div className="grid gap-2">
          {signedIn ? (
            <button type="button" className="btn btn-outline btn-sm justify-self-start" onClick={() => input.current?.click()} disabled={busy}>
              <ImagePlus size={14} aria-hidden="true" /> {value ? "Replace photo" : "Upload photo"}
            </button>
          ) : (
            <Link href="/login?next=/create" className="btn btn-outline btn-sm justify-self-start">
              Sign in to upload
            </Link>
          )}
          {value && (
            <button type="button" className="inline-flex items-center gap-1.5 justify-self-start text-[12.5px] text-charcoal hover:text-espresso" onClick={() => onChange("")}>
              <Trash2 size={13} aria-hidden="true" /> Remove
            </button>
          )}
          {samples.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11.5px] text-charcoal/80">or a sample:</span>
              {samples.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChange(s)}
                  aria-label={`Use sample photograph ${i + 1}`}
                  aria-pressed={value === s}
                  className="h-8 w-8 rounded-full bg-cover bg-center ring-offset-1 aria-pressed:ring-2 aria-pressed:ring-espresso"
                  style={{ backgroundImage: `url(${s})` }}
                />
              ))}
            </div>
          )}
          {hint && <p className="text-[12px] text-charcoal/75">{hint}</p>}
          {error && (
            <p role="alert" className="text-[12.5px] text-[#9A4A3F]">
              {error}
            </p>
          )}
        </div>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0])} />
    </div>
  );
}
