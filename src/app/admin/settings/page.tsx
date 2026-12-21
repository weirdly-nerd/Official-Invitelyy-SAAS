"use client";

import { useEffect, useState } from "react";
import { AdminHeader, Loading, Notice } from "@/components/admin/AdminUi";
import { adminSend, useAdminData } from "@/components/admin/useAdminData";

interface Settings {
  requirePaymentToPublish: boolean;
  priceInr: number;
  supportEmail: string;
  showPlaceholderTestimonials: boolean;
}

export default function AdminSettings() {
  const { data, error, loading, reload } = useAdminData<{ settings: Settings }>("/api/admin/settings");
  const [s, setS] = useState<Settings | null>(null);
  const [msg, setMsg] = useState({ error: "", ok: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data) return;
    const id = window.setTimeout(() => setS(data.settings), 0);
    return () => window.clearTimeout(id);
  }, [data]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!s) return;
    setSaving(true);
    const err = await adminSend("/api/admin/settings", "PUT", s);
    setMsg({ error: err, ok: err ? "" : "Settings saved." });
    setSaving(false);
    if (!err) await reload();
  }

  return (
    <div>
      <AdminHeader eyebrow="Platform" title="Settings" />
      <Notice error={msg.error || error} ok={msg.ok} />
      {loading && !s ? (
        <Loading />
      ) : (
        s && (
          <form onSubmit={save} className="mt-8 grid max-w-[640px] gap-6">
            <fieldset className="grid gap-4 rounded-[16px] border border-line bg-cream p-6">
              <legend className="eyebrow px-2">Publishing</legend>
              <label className="flex items-start gap-3 text-[14.5px]">
                <input type="checkbox" className="mt-1 accent-[#352B27]" checked={s.requirePaymentToPublish} onChange={(e) => setS({ ...s, requirePaymentToPublish: e.target.checked })} />
                <span>
                  Require a one-time payment to publish
                  <span className="block text-[13px] text-charcoal">When off, anyone with an account can publish for free.</span>
                </span>
              </label>
              <label>
                <span className="label">Price per invitation (₹)</span>
                <input
                  type="number"
                  className="field max-w-[200px]"
                  min={1}
                  max={100000}
                  required
                  value={s.priceInr}
                  disabled={!s.requirePaymentToPublish}
                  onChange={(e) => setS({ ...s, priceInr: Math.round(Number(e.target.value)) })}
                />
              </label>
            </fieldset>
            <fieldset className="grid gap-4 rounded-[16px] border border-line bg-cream p-6">
              <legend className="eyebrow px-2">Site</legend>
              <label>
                <span className="label">Support email</span>
                <input type="email" className="field" required value={s.supportEmail} onChange={(e) => setS({ ...s, supportEmail: e.target.value })} />
              </label>
              <label className="flex items-start gap-3 text-[14.5px]">
                <input type="checkbox" className="mt-1 accent-[#352B27]" checked={s.showPlaceholderTestimonials} onChange={(e) => setS({ ...s, showPlaceholderTestimonials: e.target.checked })} />
                <span>
                  Show labelled placeholder testimonials
                  <span className="block text-[13px] text-charcoal">Only used while no real testimonial is published. Turn off before launch to hide the section.</span>
                </span>
              </label>
            </fieldset>
            <button type="submit" className="btn justify-self-start" disabled={saving}>
              Save settings
            </button>
          </form>
        )
      )}
    </div>
  );
}
