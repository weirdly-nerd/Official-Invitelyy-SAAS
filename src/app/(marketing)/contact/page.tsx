"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/site";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Invitelyy enquiry from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} <${form.email}>`);
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  }

  return (
    <div className="paper">
      <section className="shell grid gap-14 pb-28 pt-[150px] lg:grid-cols-[1fr_520px]">
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="display mt-4 text-[clamp(36px,5vw,60px)] tracking-[-0.03em]">We&apos;d love to help.</h1>
          <p className="lede mt-6 max-w-[440px]">Questions about a design, your invitation or a payment — a real person reads every message and replies within a day.</p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="mt-8 inline-flex items-center gap-2 text-[16px] text-espresso underline underline-offset-4">
            <Mail size={17} aria-hidden="true" /> {SUPPORT_EMAIL}
          </a>
        </div>
        <form onSubmit={onSubmit} className="grid gap-5 rounded-[18px] border border-line bg-cream p-8">
          <label>
            <span className="label">Your name</span>
            <input className="field" required maxLength={80} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label>
            <span className="label">Email</span>
            <input type="email" className="field" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label>
            <span className="label">Message</span>
            <textarea className="field" required rows={6} maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </label>
          <button type="submit" className="btn justify-self-start">
            Open in your email app
          </button>
          <p className="text-[12.5px] text-charcoal">This opens your email app with the message ready to send.</p>
        </form>
      </section>
    </div>
  );
}
