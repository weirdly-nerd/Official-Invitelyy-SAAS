"use client";

import { useEffect, useRef, useState } from "react";

interface PhoneDemoProps {
  src?: string;
  title?: string;
}

/**
 * A phone running the real sample invitation in an iframe at true mobile
 * width. The frame only loads once it scrolls near the viewport.
 */
export default function PhoneDemo({
  src = "/preview/sunset-in-udaipur?embed=1",
  title = "Sample invitation for Riya and Aryan, Sunset in Udaipur design",
}: PhoneDemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative h-[660px] w-[320px] rounded-[48px] bg-[#241C19] p-[11px] shadow-[0_50px_90px_-40px_rgba(36,28,25,.7)]">
      <div className="absolute left-1/2 top-[18px] z-10 h-[22px] w-[90px] -translate-x-1/2 rounded-full bg-[#241C19]" aria-hidden="true" />
      <div className="h-full w-full overflow-hidden rounded-[38px] bg-ivory">
        {load ? (
          <iframe
            title={title}
            src={src}
            className="h-full w-full border-0"
          />
        ) : (
          <div className="paper h-full w-full" />
        )}
      </div>
    </div>
  );
}
