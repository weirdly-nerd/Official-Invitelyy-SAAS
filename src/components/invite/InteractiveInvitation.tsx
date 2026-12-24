"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { interactivePage, toDraft, type InteractiveConfig } from "@/lib/invite/interactive-config";
import { coupleNames } from "@/lib/invite/resolve";
import type { InteractiveId } from "@/lib/invite/types";
import { ReportDialog } from "./ReportLink";

/** Typing in the builder changes the details on every key; wait for a pause before redrawing. */
const REDRAW_DELAY_MS = 400;

interface InteractiveInvitationProps {
  design: InteractiveId;
  /** Fills the screen while the design loads */
  background: string;
  /** Without it the design shows its own sample couple */
  config?: InteractiveConfig;
  /** Published slug: lets a guest report the page */
  slug?: string;
  /** Set when the page has something above the frame, such as a toolbar */
  viewportHeight?: string;
}

interface FrameMessage {
  type?: string;
  color?: string;
}

/** An invitation that draws itself, in a frame that fills the page. */
export default function InteractiveInvitation({ design, background, config, slug, viewportHeight }: InteractiveInvitationProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const hasOpened = useRef(false);
  const [isReporting, setIsReporting] = useState(false);
  const draft = useMemo(() => (config ? toDraft(config) : undefined), [config]);
  const title = config ? `Invitation from ${coupleNames(config.couple.first, config.couple.second)}` : "Sample invitation";

  useEffect(() => {
    const redraw = () => {
      const element = frame.current;
      if (!element) return;
      const url = interactivePage(design, { draft, from: window.location.hash, skip: hasOpened.current });
      if (hasOpened.current) element.contentWindow?.location.replace(url);
      else element.src = url;
      hasOpened.current = true;
    };
    const timer = window.setTimeout(redraw, hasOpened.current ? REDRAW_DELAY_MS : 0);
    return () => window.clearTimeout(timer);
  }, [design, draft]);

  useEffect(() => {
    const before = document.body.style.backgroundColor;
    // iPhone Safari fills the areas behind its clock and toolbar with the body's colour.
    document.body.style.backgroundColor = background;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const message = event.data as FrameMessage | null;
      if (message?.type === "invitation:report") setIsReporting(true);
      if (message?.type === "invitation:edge" && typeof message.color === "string") document.body.style.backgroundColor = message.color;
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      document.body.style.backgroundColor = before;
    };
  }, [background]);

  return (
    <>
      <iframe
        ref={frame}
        title={title}
        allow="autoplay; web-share; clipboard-write"
        // Not position: fixed, or iPhone Safari would keep the first colours it sees behind its toolbar.
        className="block w-full border-0"
        style={{ height: viewportHeight ?? "100dvh", background }}
      />
      {config && (
        <noscript>
          <h1>{coupleNames(config.couple.first, config.couple.second)}</h1>
          <p>{config.greeting}</p>
          <p>This invitation opens by touch, so it needs JavaScript. Please turn it on to see the details.</p>
        </noscript>
      )}
      {isReporting && slug && <ReportDialog slug={slug} onClose={() => setIsReporting(false)} />}
    </>
  );
}
