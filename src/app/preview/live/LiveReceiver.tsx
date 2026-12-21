"use client";

import { useEffect, useState } from "react";
import InvitationRenderer from "@/components/invite/InvitationRenderer";
import { LIVE_MESSAGE } from "@/components/invite/DeviceFrame";
import { contentSchema, templateConfigSchema } from "@/lib/invite/schema";
import type { InvitationContent, TemplateConfig } from "@/lib/invite/types";

interface LiveState {
  template: TemplateConfig;
  content: InvitationContent;
}

/** Renders whatever the builder (same origin only) posts to this frame. */
export default function LiveReceiver() {
  const [state, setState] = useState<LiveState | null>(null);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      const data = e.data as { type?: string; template?: unknown; content?: unknown };
      if (data?.type !== LIVE_MESSAGE) return;
      const template = templateConfigSchema.safeParse(data.template);
      const content = contentSchema.safeParse(data.content);
      if (template.success && content.success) {
        setState({ template: template.data as TemplateConfig, content: content.data as InvitationContent });
      }
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: `${LIVE_MESSAGE}:ready` }, window.location.origin);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  if (!state) {
    return <div className="paper grid min-h-[100svh] place-items-center text-[13px] text-charcoal">Preparing your preview…</div>;
  }
  return <InvitationRenderer template={state.template} content={state.content} preview />;
}
