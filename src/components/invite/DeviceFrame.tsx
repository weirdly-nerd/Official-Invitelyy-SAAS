"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { InvitationContent, TemplateConfig } from "@/lib/invite/types";

export type Device = "mobile" | "desktop";

const SIZES: Record<Device, { w: number; h: number }> = {
  mobile: { w: 390, h: 800 },
  desktop: { w: 1280, h: 800 },
};

export const LIVE_MESSAGE = "invitelyy:live-preview";

interface DeviceFrameProps {
  device: Device;
  /** Static preview URL, e.g. /preview/the-ivory-affair?embed=1 */
  src?: string;
  /** Live preview: content is posted to /preview/live as it changes */
  live?: { template: TemplateConfig; content: InvitationContent };
  title: string;
  className?: string;
}

/**
 * Renders an invitation in a real iframe at true device width and scales
 * it to fit, so responsive layouts are exactly what guests will see.
 */
export default function DeviceFrame({ device, src, live, title, className = "" }: DeviceFrameProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  const size = SIZES[device];

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const post = useCallback(() => {
    if (!live || !frame.current?.contentWindow) return;
    frame.current.contentWindow.postMessage({ type: LIVE_MESSAGE, ...live }, window.location.origin);
  }, [live]);

  useEffect(() => {
    if (!live) return;
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      if ((e.data as { type?: string })?.type === `${LIVE_MESSAGE}:ready`) {
        setReady(true);
        post();
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [live, post]);

  useEffect(() => {
    if (ready) post();
  }, [ready, post]);

  // Leave room for the bezel and shadow so they are never clipped.
  const GUTTER = 28;
  const scale = box.w && box.h ? Math.max(0.1, Math.min((box.w - GUTTER) / size.w, (box.h - GUTTER) / size.h, 1)) : 0;
  const isMobile = device === "mobile";

  return (
    <div ref={wrap} className={`flex items-center justify-center overflow-hidden ${className || "relative h-full w-full"}`}>
      <div
        className="relative shrink-0 overflow-hidden bg-cream transition-opacity duration-300"
        style={{
          width: size.w,
          height: size.h,
          transform: `scale(${scale})`,
          opacity: scale ? 1 : 0,
          borderRadius: isMobile ? 44 : 12,
          boxShadow: isMobile
            ? "0 0 0 10px #241C19, 0 0 0 11px #4a3d37, 0 40px 80px -30px rgba(36,28,25,.55)"
            : "0 0 0 1px rgba(53,43,39,.18), 0 40px 80px -40px rgba(36,28,25,.45)",
        }}
      >
        {!isMobile && (
          <div className="flex h-8 items-center gap-1.5 border-b border-line bg-beige px-3" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#d9cfc2]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#d9cfc2]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#d9cfc2]" />
          </div>
        )}
        <iframe
          ref={frame}
          title={title}
          src={live ? "/preview/live" : src}
          className="block w-full border-0"
          style={{ height: isMobile ? size.h : size.h - 32 }}
          loading="lazy"
        />
      </div>
    </div>
  );
}
