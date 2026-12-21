"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import type { FaqItem } from "@/lib/faq";

/** Accessible accordion: buttons with aria-expanded control labelled regions. */
export default function FAQAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();

  return (
    <div className="border-t border-line">
      {faqs.map((faq, i) => {
        const isOpen = open === i;
        const btn = `${base}-q${i}`;
        const panel = `${base}-a${i}`;
        return (
          <div key={faq.q} className="border-b border-line">
            <h3>
              <button
                id={btn}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex min-h-[44px] w-full items-center justify-between gap-6 py-5 text-left"
              >
                <span className="font-sans text-[18px] font-semibold leading-snug tracking-[-0.015em] text-espresso transition-colors duration-200 group-hover:text-gold sm:text-[20px]">{faq.q}</span>
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line transition-[transform,background-color,color] duration-300 ease-out group-active:scale-95 ${
                    isOpen ? "rotate-45 bg-espresso text-ivory" : "text-charcoal group-hover:border-espresso"
                  }`}
                  aria-hidden="true"
                >
                  <Plus size={16} />
                </span>
              </button>
            </h3>
            <div
              id={panel}
              role="region"
              aria-labelledby={btn}
              className="grid transition-[grid-template-rows] duration-300 ease-[var(--ease)]"
              style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <p className="max-w-[64ch] pb-6 pr-12 text-[15px] leading-[1.75] text-charcoal">{faq.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
