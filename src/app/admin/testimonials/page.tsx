"use client";

import { useState } from "react";
import { AdminHeader, Loading, Notice, Pill } from "@/components/admin/AdminUi";
import { adminSend, useAdminData } from "@/components/admin/useAdminData";

interface T {
  _id: string;
  name: string;
  detail: string;
  quote: string;
  published: boolean;
}

const EMPTY = { name: "", detail: "", quote: "", published: false };

export default function AdminTestimonials() {
  const { data, error, loading, reload } = useAdminData<{ testimonials: T[] }>("/api/admin/testimonials");
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState({ error: "", ok: "" });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const err = await adminSend("/api/admin/testimonials", "POST", form);
    setMsg({ error: err, ok: err ? "" : "Testimonial added." });
    if (!err) {
      setForm(EMPTY);
      await reload();
    }
  }

  async function toggle(t: T) {
    const err = await adminSend(`/api/admin/testimonials/${t._id}`, "PATCH", { published: !t.published });
    setMsg({ error: err, ok: err ? "" : t.published ? "Hidden from the homepage." : "Published to the homepage." });
    if (!err) await reload();
  }

  async function remove(t: T) {
    if (!window.confirm(`Delete the testimonial from ${t.name}?`)) return;
    const err = await adminSend(`/api/admin/testimonials/${t._id}`, "DELETE");
    setMsg({ error: err, ok: err ? "" : "Testimonial deleted." });
    if (!err) await reload();
  }

  const published = data?.testimonials.filter((t) => t.published).length ?? 0;

  return (
    <div>
      <AdminHeader eyebrow="Social proof" title="Testimonials" />
      <p className="lede mt-3 max-w-[660px]">
        Only add words real couples have given you permission to share. The homepage shows the three newest published testimonials; until there is at least one, it shows clearly
        labelled placeholders (or nothing — see Settings).
      </p>
      <Notice error={msg.error || error} ok={msg.ok} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <h2 className="display text-[26px]">
            {published} published · {data?.testimonials.length ?? 0} total
          </h2>
          {loading && !data ? (
            <Loading />
          ) : (
            <ul className="mt-5 grid gap-3">
              {data?.testimonials.map((t) => (
                <li key={t._id} className="rounded-[14px] border border-line bg-cream p-5">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">{t.name}</span>
                    <span className="text-[13px] text-charcoal">{t.detail}</span>
                    <span className="ml-auto">{t.published ? <Pill tone="good">Published</Pill> : <Pill>Hidden</Pill>}</span>
                  </div>
                  <p className="mt-3 font-serif text-[19px] leading-snug">&ldquo;{t.quote}&rdquo;</p>
                  <div className="mt-4 flex gap-3">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => toggle(t)}>
                      {t.published ? "Hide" : "Publish"}
                    </button>
                    <button type="button" className="text-[12.5px] text-[#9A4A3F] hover:underline" onClick={() => remove(t)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <form onSubmit={add} className="grid content-start gap-4 rounded-[16px] border border-line bg-cream p-6">
          <h2 className="display text-[24px]">Add a testimonial</h2>
          <label>
            <span className="label">Couple&apos;s names</span>
            <input className="field" required minLength={2} maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label>
            <span className="label">Detail</span>
            <input className="field" maxLength={120} placeholder="Married in Jaipur, Feb 2027" value={form.detail} onChange={(e) => setForm({ ...form, detail: e.target.value })} />
          </label>
          <label>
            <span className="label">Their words</span>
            <textarea className="field" required minLength={10} maxLength={600} value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} />
          </label>
          <label className="flex items-center gap-2 text-[14px]">
            <input type="checkbox" className="accent-[#352B27]" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Publish now
          </label>
          <button type="submit" className="btn">
            Add testimonial
          </button>
        </form>
      </div>
    </div>
  );
}
