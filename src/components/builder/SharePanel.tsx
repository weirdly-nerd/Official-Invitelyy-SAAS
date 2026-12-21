"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, ExternalLink, Mail, MessageCircle, Share2 } from "lucide-react";
import QRCode from "qrcode";

interface SharePanelProps {
  url: string;
  names: string;
}

/** Everything a couple needs to send the invitation, plus a printable QR code. */
export default function SharePanel({ url, names }: SharePanelProps) {
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState("");
  const [canShare, setCanShare] = useState(false);
  const message = `You're invited to celebrate with ${names}. Open our invitation: ${url}`;

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(url, { width: 640, margin: 2, color: { dark: "#352B27", light: "#FFFEFA" }, errorCorrectionLevel: "M" })
      .then((data) => alive && setQr(data))
      .catch((err: unknown) => console.error("[qr]", err));
    const id = window.setTimeout(() => setCanShare(typeof navigator.share === "function"), 0);
    return () => {
      alive = false;
      window.clearTimeout(id);
    };
  }, [url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy your invitation link:", url);
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title: `${names} — you're invited`, text: message, url });
    } catch {
      // Share sheet dismissed.
    }
  }

  const file = `invitation-qr-${url.split("/").pop() ?? "code"}.png`;

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-3 rounded-[14px] border border-line bg-cream p-4 sm:flex-row sm:items-center">
        <p className="min-w-0 flex-1 truncate font-medium text-espresso" title={url}>
          {url}
        </p>
        <button type="button" onClick={copy} className="btn btn-sm shrink-0">
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {copied ? "Copied" : "Copy Link"}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {copied ? "Link copied to clipboard" : ""}
      </p>

      <div className="grid gap-2 sm:grid-cols-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="btn" style={{ background: "#3F5A45" }}>
          <MessageCircle size={15} aria-hidden="true" /> Share on WhatsApp
        </a>
        {canShare ? (
          <button type="button" onClick={nativeShare} className="btn btn-outline">
            <Share2 size={15} aria-hidden="true" /> Share via other apps
          </button>
        ) : (
          <a href={`mailto:?subject=${encodeURIComponent(`${names} — you're invited`)}&body=${encodeURIComponent(message)}`} className="btn btn-outline">
            <Mail size={15} aria-hidden="true" /> Share by email
          </a>
        )}
        <a href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(`You're invited — ${names}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
          Telegram
        </a>
        <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
          <ExternalLink size={15} aria-hidden="true" /> Preview Published Invitation
        </a>
      </div>

      <div className="flex items-center gap-5 rounded-[14px] border border-line bg-cream p-4">
        <div className="h-[112px] w-[112px] shrink-0 overflow-hidden rounded-[8px] bg-ivory">
          {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
          {qr && <img src={qr} alt={`QR code for ${url}`} width={112} height={112} />}
        </div>
        <div>
          <p className="font-serif text-[21px]">QR code</p>
          <p className="mt-1 text-[13px] text-charcoal">Print it on cards, welcome boards or place settings.</p>
          <a href={qr || undefined} download={file} aria-disabled={!qr} className="btn btn-outline btn-sm mt-3">
            <Download size={14} aria-hidden="true" /> Download QR Code
          </a>
        </div>
      </div>
    </div>
  );
}
