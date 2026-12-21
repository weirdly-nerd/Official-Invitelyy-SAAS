"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface FAQ {
  q: string;
  a: string;
}

export default function FAQAccordion({ faqs }: { faqs: FAQ[] }) {
  const [open, setOpen] = useState<number | null>(null);

  const toggle = useCallback((i: number) => {
    setOpen((prev) => (prev === i ? null : i));
  }, []);

  return (
    <div className="divide-y divide-ink/10">
      {faqs.map((faq, i) => (
        <AccordionItem
          key={i}
          faq={faq}
          isOpen={open === i}
          onToggle={() => toggle(i)}
        />
      ))}
    </div>
  );
}

function AccordionItem({
  faq,
  isOpen,
  onToggle,
}: {
  faq: FAQ;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(isOpen ? contentRef.current.scrollHeight : 0);
    }
  }, [isOpen]);

  return (
    <div
      className={`transition-colors duration-300 ${
        isOpen ? "border-l-2 border-l-gold pl-4 -ml-4" : ""
      }`}
    >
      <button
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left font-jost text-[14.5px] text-ink transition-colors hover:text-maroon"
      >
        <span className={isOpen ? "font-medium text-ink" : ""}>{faq.q}</span>
        <span
          className={`shrink-0 text-lg text-gold transition-transform duration-300 ${
            isOpen ? "rotate-45" : ""
          }`}
        >
          +
        </span>
      </button>
      <div
        style={{ maxHeight: height, overflow: "hidden" }}
        className="transition-[max-height] duration-400 ease-[var(--iv-ease)]"
      >
        <div ref={contentRef} className="pb-5 font-jost text-[13.5px] leading-relaxed text-ink/60">
          {faq.a}
        </div>
      </div>
    </div>
  );
}
