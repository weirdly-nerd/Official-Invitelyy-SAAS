"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryLayout } from "@/lib/invite/types";

interface GalleryProps {
  images: string[];
  layout: GalleryLayout;
  names: string;
}

export default function Gallery({ images, layout, names }: GalleryProps) {
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);

  const close = useCallback(() => {
    setOpen(null);
    lastTrigger.current?.focus();
  }, []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    if (open === null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  if (!images.length) return null;

  const tile = (src: string, i: number, className: string, sizes: string) => (
    <button
      key={`${src}-${i}`}
      type="button"
      onClick={(e) => {
        lastTrigger.current = e.currentTarget;
        setOpen(i);
      }}
      className={`group relative block overflow-hidden ${className}`}
      aria-label={`Open photograph ${i + 1} of ${images.length}`}
    >
      <Image
        src={src}
        alt={`${names} — photograph ${i + 1}`}
        fill
        sizes={sizes}
        className="photo-warm object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
        loading="lazy"
      />
    </button>
  );

  let grid;
  if (layout === "film") {
    grid = (
      <div className="no-scrollbar -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-2">
        {images.map((src, i) => tile(src, i, "aspect-[3/4] w-[68vw] max-w-[300px] shrink-0 snap-center rounded-[2px]", "300px"))}
      </div>
    );
  } else if (layout === "masonry") {
    grid = (
      <div className="columns-2 gap-3 md:columns-3 [&>*]:mb-3">
        {images.map((src, i) => tile(src, i, `w-full break-inside-avoid rounded-[2px] ${i % 3 === 0 ? "aspect-[3/4]" : i % 3 === 1 ? "aspect-square" : "aspect-[4/5]"}`, "(max-width:768px) 50vw, 33vw"))}
      </div>
    );
  } else {
    grid = (
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {images.map((src, i) => tile(src, i, "aspect-square w-full", "(max-width:768px) 50vw, 33vw"))}
      </div>
    );
  }

  return (
    <>
      {grid}
      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photograph ${open + 1} of ${images.length}`}
          className="fade-in fixed inset-0 z-[80] flex items-center justify-center bg-[rgba(28,22,19,.94)] p-4"
          onClick={close}
        >
          <div className="relative h-[82vh] w-full max-w-[1000px]" onClick={(e) => e.stopPropagation()}>
            <Image src={images[open]} alt={`${names} — photograph ${open + 1}`} fill sizes="100vw" className="photo-warm object-contain" />
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full text-[#F8F5EF] transition hover:bg-white/10"
            aria-label="Close gallery"
          >
            <X size={22} />
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-[#F8F5EF] transition hover:bg-white/10"
                aria-label="Previous photograph"
              >
                <ChevronLeft size={26} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-[#F8F5EF] transition hover:bg-white/10"
                aria-label="Next photograph"
              >
                <ChevronRight size={26} />
              </button>
            </>
          )}
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs tracking-[0.2em] text-[#E9DDC9]">
            {open + 1} / {images.length}
          </p>
        </div>
      )}
    </>
  );
}
