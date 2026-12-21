"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { AdminHeader, Loading, Notice } from "@/components/admin/AdminUi";
import { adminSend, useAdminData } from "@/components/admin/useAdminData";
import type { CategoryDef } from "@/lib/invite/catalog";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

export default function AdminCategories() {
  const { data, error, loading, reload } = useAdminData<{ categories: CategoryDef[] }>("/api/admin/categories");
  const [list, setList] = useState<CategoryDef[]>([]);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState({ error: "", ok: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data) return;
    const id = window.setTimeout(() => setList(data.categories), 0);
    return () => window.clearTimeout(id);
  }, [data]);

  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    setList(next);
  };

  async function save() {
    setSaving(true);
    const err = await adminSend("/api/admin/categories", "PUT", { categories: list });
    setMsg({ error: err, ok: err ? "" : "Categories saved. The gallery filters update immediately." });
    setSaving(false);
    if (!err) await reload();
  }

  return (
    <div>
      <AdminHeader eyebrow="Collection" title="Categories">
        <button type="button" className="btn" onClick={save} disabled={saving || !list.length}>
          Save order & names
        </button>
      </AdminHeader>
      <p className="lede mt-3 max-w-[620px]">These are the gallery filters. Removing a category does not change templates; re-tag them on the Templates page.</p>
      <Notice error={msg.error || error} ok={msg.ok} />
      {loading && !data ? (
        <Loading />
      ) : (
        <div className="mt-8 max-w-[720px]">
          <ol className="grid gap-2">
            {list.map((c, i) => (
              <li key={c.slug} className="flex items-center gap-2 rounded-[12px] border border-line bg-cream px-3 py-2">
                <span className="w-7 font-serif text-gold">{String(i + 1).padStart(2, "0")}</span>
                <label className="flex-1">
                  <span className="sr-only">Name for {c.slug}</span>
                  <input className="field py-2" value={c.name} maxLength={40} onChange={(e) => setList(list.map((x) => (x.slug === c.slug ? { ...x, name: e.target.value } : x)))} />
                </label>
                <code className="hidden w-[140px] truncate text-[12px] text-charcoal sm:block">{c.slug}</code>
                <button type="button" className="grid h-9 w-9 place-items-center rounded-full hover:bg-beige disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${c.name} up`}>
                  <ArrowUp size={14} />
                </button>
                <button type="button" className="grid h-9 w-9 place-items-center rounded-full hover:bg-beige disabled:opacity-30" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${c.name} down`}>
                  <ArrowDown size={14} />
                </button>
                <button type="button" className="grid h-9 w-9 place-items-center rounded-full text-[#9A4A3F] hover:bg-[#F7EEEB]" onClick={() => setList(list.filter((x) => x.slug !== c.slug))} aria-label={`Remove ${c.name}`}>
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ol>
          <form
            className="mt-5 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const slug = slugify(name);
              if (slug.length < 2 || list.some((c) => c.slug === slug)) {
                setMsg({ error: "Use a new, unique name of at least two letters.", ok: "" });
                return;
              }
              setList([...list, { slug, name: name.trim() }]);
              setName("");
              setMsg({ error: "", ok: "" });
            }}
          >
            <label className="flex-1">
              <span className="sr-only">New category name</span>
              <input className="field" placeholder="e.g. Destination Goa" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <button type="submit" className="btn btn-outline">
              <Plus size={14} aria-hidden="true" /> Add
            </button>
          </form>
          <p className="mt-2 text-[12.5px] text-charcoal">Remember to save after adding, removing or reordering.</p>
        </div>
      )}
    </div>
  );
}
