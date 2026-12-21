"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Monitor, Smartphone, X } from "lucide-react";
import DeviceFrame, { type Device } from "@/components/invite/DeviceFrame";
import type { CategoryDef } from "@/lib/invite/catalog";
import type { TemplateConfig } from "@/lib/invite/types";

interface TemplatePreviewModalProps {
  template: TemplateConfig;
  categories: CategoryDef[];
  onClose: () => void;
  /** In the builder, choosing a design stays on the page */
  onUse?: (id: string) => void;
}

export default function TemplatePreviewModal({ template, categories, onClose, onUse }: TemplatePreviewModalProps) {
  const [device, setDevice] = useState<Device>("mobile");
  const closeRef = useRef<HTMLButtonElement>(null);
  const names = template.categories.map((slug) => categories.find((c) => c.slug === slug)?.name ?? slug);

  useEffect(() => {
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tpl-preview-title"
      className="fade-in fixed inset-0 z-[70] flex items-stretch justify-center bg-[rgba(36,28,25,.62)] p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="paper modal-rise flex w-full max-w-[1180px] flex-col overflow-hidden sm:rounded-[20px] md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <aside className="flex shrink-0 flex-col gap-5 border-b border-line p-6 md:w-[320px] md:border-b-0 md:border-r md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">{names[0]}</p>
              <h2 id="tpl-preview-title" className="display mt-2 text-[34px]">
                {template.name}
              </h2>
            </div>
            <button ref={closeRef} type="button" onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-beige" aria-label="Close preview">
              <X size={19} />
            </button>
          </div>
          <p className="hidden text-[14.5px] leading-relaxed text-charcoal md:block">{template.description}</p>
          <ul className="hidden flex-wrap gap-1.5 md:flex">
            {names.map((n) => (
              <li key={n} className="rounded-full border border-line px-3 py-1 text-[11.5px] text-charcoal">
                {n}
              </li>
            ))}
          </ul>
          <div className="inline-flex self-start rounded-full border border-line bg-cream p-1" role="group" aria-label="Preview size">
            {(["mobile", "desktop"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDevice(d)}
                aria-pressed={device === d}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold text-charcoal transition aria-pressed:bg-espresso aria-pressed:text-ivory"
              >
                {d === "mobile" ? <Smartphone size={14} aria-hidden="true" /> : <Monitor size={14} aria-hidden="true" />}
                {d === "mobile" ? "Mobile" : "Desktop"}
              </button>
            ))}
          </div>
          <div className="mt-auto hidden gap-2 md:grid">
            {onUse ? (
              <button type="button" className="btn" onClick={() => onUse(template.id)}>
                Use This Design <ArrowRight size={15} className="arrow" aria-hidden="true" />
              </button>
            ) : (
              <Link href={`/create?template=${template.id}`} className="btn">
                Use This Design <ArrowRight size={15} className="arrow" aria-hidden="true" />
              </Link>
            )}
            <Link href={`/preview/${template.id}`} target="_blank" className="btn btn-outline">
              Open full page
            </Link>
          </div>
        </aside>
        <div className="relative min-h-0 flex-1 bg-beige/70 p-4 sm:p-8">
          <DeviceFrame device={device} src={`/preview/${template.id}?embed=1`} title={`${template.name} sample invitation`} />
        </div>
        <div className="border-t border-line p-4 md:hidden">
          {onUse ? (
            <button type="button" className="btn w-full" onClick={() => onUse(template.id)}>
              Use This Design
            </button>
          ) : (
            <Link href={`/create?template=${template.id}`} className="btn w-full">
              Use This Design
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
