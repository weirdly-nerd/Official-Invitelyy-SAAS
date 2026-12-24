"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface DialogProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}

/** Native <dialog> as a modal: focus trapping, Escape and inert background come for free. */
export default function Dialog({ title, onClose, children, wide }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!el.open) el.showModal();
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    el.addEventListener("cancel", onCancel);
    return () => el.removeEventListener("cancel", onCancel);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      // A drag that starts inside and ends outside also counts as a click here, so check where it began.
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === ref.current;
      }}
      onClick={(e) => e.target === ref.current && pressedBackdrop.current && onClose()}
      className={`modal-rise m-auto w-[calc(100%-2rem)] rounded-[18px] border border-line bg-ivory p-0 text-espresso shadow-[0_40px_90px_-30px_rgba(36,28,25,.5)] backdrop:bg-espresso/35 ${
        wide ? "max-w-[620px]" : "max-w-[460px]"
      }`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
        <h2 id="dialog-title" className="display text-[28px]">
          {title}
        </h2>
        <button type="button" onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-beige" aria-label="Close">
          <X size={17} />
        </button>
      </div>
      <div className="px-6 py-6">{children}</div>
    </dialog>
  );
}
