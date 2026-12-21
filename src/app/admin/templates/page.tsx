"use client";

import Link from "next/link";
import { useState } from "react";
import { Copy, ExternalLink, Plus } from "lucide-react";
import { AdminHeader, Loading, Notice, Pill } from "@/components/admin/AdminUi";
import TemplateEditor from "@/components/admin/TemplateEditor";
import { adminSend, useAdminData } from "@/components/admin/useAdminData";
import TemplateCover from "@/components/invite/TemplateCover";
import type { CategoryDef } from "@/lib/invite/catalog";
import type { TemplateConfig } from "@/lib/invite/types";

type Row = TemplateConfig & { builtin: boolean };
type Editing = { config: TemplateConfig; isNew: boolean } | null;

function strip(t: Row): TemplateConfig {
  const { builtin: _b, source: _s, ...rest } = t;
  void _b;
  void _s;
  return rest;
}

export default function AdminTemplates() {
  const { data, error, loading, reload } = useAdminData<{ templates: Row[] }>("/api/admin/templates");
  const cats = useAdminData<{ categories: CategoryDef[] }>("/api/admin/categories");
  const [editing, setEditing] = useState<Editing>(null);
  const [msg, setMsg] = useState({ error: "", ok: "" });

  async function save(config: TemplateConfig): Promise<string> {
    if (!editing) return "";
    const { id, source: _s, ...rest } = config;
    void _s;
    const err = editing.isNew
      ? await adminSend("/api/admin/templates", "POST", { config: { ...rest, id } })
      : await adminSend(`/api/admin/templates/${id}`, "PUT", { config: { ...rest, active: undefined }, active: rest.active !== false });
    if (!err) {
      setEditing(null);
      setMsg({ error: "", ok: `${config.name} saved. It's live in the gallery now.` });
      await reload();
    }
    return err;
  }

  async function setActive(t: Row, active: boolean) {
    const err = await adminSend(`/api/admin/templates/${t.id}`, "PUT", { active });
    setMsg({ error: err, ok: err ? "" : `${t.name} is now ${active ? "visible" : "hidden"}.` });
    if (!err) await reload();
  }

  async function remove(t: Row) {
    const label = t.builtin ? `Restore ${t.name} to its original design? Your edits will be discarded.` : `Delete ${t.name}? This can't be undone.`;
    if (!window.confirm(label)) return;
    const err = await adminSend(`/api/admin/templates/${t.id}`, "DELETE");
    setMsg({ error: err, ok: err ? "" : t.builtin ? `${t.name} restored.` : `${t.name} deleted.` });
    if (!err) await reload();
  }

  if (editing) {
    return (
      <div>
        <AdminHeader eyebrow="Templates" title={editing.isNew ? "New template" : `Edit ${editing.config.name}`} />
        <div className="mt-8">
          <TemplateEditor initial={editing.config} isNew={editing.isNew} categories={cats.data?.categories ?? []} onSave={save} onCancel={() => setEditing(null)} />
        </div>
      </div>
    );
  }

  const first = data?.templates[0];

  return (
    <div>
      <AdminHeader eyebrow="Collection" title="Templates">
        {first && (
          <button
            type="button"
            className="btn"
            onClick={() => setEditing({ isNew: true, config: { ...strip(first), id: "", name: "", descriptor: "", description: "", previewImage: undefined, isNew: true, active: false } })}
          >
            <Plus size={15} aria-hidden="true" /> New template
          </button>
        )}
      </AdminHeader>
      <p className="lede mt-3 max-w-[640px]">Designs are data: create, adjust or hide them here and the gallery and builder update immediately. New templates start hidden so you can review them first.</p>
      <Notice error={msg.error || error} ok={msg.ok} />
      {loading && !data ? (
        <Loading />
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {data?.templates.map((t) => (
            <li key={t.id} className={`overflow-hidden rounded-[16px] border border-line bg-cream ${t.active === false ? "opacity-70" : ""}`}>
              <div className="border-b border-line bg-beige px-10 pt-6">
                <div className="overflow-hidden rounded-t-[4px]">
                  <TemplateCover template={t} />
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="display truncate text-[24px]">{t.name}</h2>
                    <p className="truncate text-[12.5px] text-charcoal">{t.id}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {t.active === false ? <Pill tone="bad">Hidden</Pill> : <Pill tone="good">Visible</Pill>}
                    <Pill>{t.builtin ? (t.source === "builtin" ? "Built-in · edited" : "Built-in") : "Custom"}</Pill>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-sm" onClick={() => setEditing({ isNew: false, config: strip(t) })}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setActive(t, t.active === false)}>
                    {t.active === false ? "Show" : "Hide"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    aria-label={`Duplicate ${t.name}`}
                    onClick={() => setEditing({ isNew: true, config: { ...strip(t), id: `${t.id}-copy`, name: `${t.name} (copy)`, active: false } })}
                  >
                    <Copy size={13} aria-hidden="true" />
                  </button>
                  <Link href={`/preview/${t.id}`} target="_blank" className="btn btn-outline btn-sm" aria-label={`Preview ${t.name}`}>
                    <ExternalLink size={13} aria-hidden="true" />
                  </Link>
                  {(!t.builtin || t.source === "builtin") && (
                    <button type="button" className="ml-auto text-[12.5px] text-[#9A4A3F] hover:underline" onClick={() => remove(t)}>
                      {t.builtin ? "Restore original" : "Delete"}
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
