"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { InvitationContent, TemplateConfig } from "@/lib/invite/types";
import { resolveTheme } from "@/lib/invite/resolve";
import { sampleContentFor } from "@/lib/invite/sample";
import Hero from "./Hero";
import { themeStyle } from "./theme-style";

const W = 400;
const H = 560;

interface TemplateCoverProps {
  template: TemplateConfig;
  content?: InvitationContent;
  className?: string;
  showMessage?: boolean;
}

export default function TemplateCover(props: TemplateCoverProps) {
  const { template, className = "" } = props;
  if (!template.interactive || !template.previewImage) return <LiveCover {...props} />;
  return (
    <div className={`relative w-full overflow-hidden ${className}`} style={{ aspectRatio: `${W} / ${H}`, background: template.colors.background }} aria-hidden="true">
      <Image src={template.previewImage} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
    </div>
  );
}

/**
 * The template's opening card, drawn live from its config at 400×560 and
 * scaled to fit. Every gallery thumbnail is the real renderer, so what a
 * couple picks is what their guests will see.
 */
function LiveCover({ template, content, className = "", showMessage }: TemplateCoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const data = content ?? sampleContentFor(template.id);
  const theme = resolveTheme(template, data.design);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setScale(el.clientWidth / W);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className={`relative w-full overflow-hidden ${className}`} style={{ aspectRatio: `${W} / ${H}` }} aria-hidden="true">
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: W, height: H, transform: `scale(${scale})`, opacity: scale ? 1 : 0, transition: "opacity .3s", ...themeStyle(theme) }}
      >
        <Hero content={data} theme={theme} mode="cover" showMessage={showMessage} />
      </div>
    </div>
  );
}
