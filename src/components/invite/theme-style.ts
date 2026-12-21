import type { CSSProperties } from "react";
import type { ResolvedTheme, TemplateConfig } from "@/lib/invite/types";
import { isDark } from "@/lib/invite/resolve";

const TEXTURES: Record<TemplateConfig["texture"], string> = {
  paper:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .2 0 0 0 0 .16 0 0 0 0 .13 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E\")",
  linen:
    "repeating-linear-gradient(0deg, rgba(60,45,35,.025) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(60,45,35,.025) 0 1px, transparent 1px 3px)",
  none: "none",
};

/** CSS custom properties every invitation component reads. */
export function themeStyle(theme: ResolvedTheme, viewportHeight?: string): CSSProperties {
  const c = theme.colors;
  return {
    ["--c-bg" as string]: c.background,
    ["--c-surface" as string]: c.surface,
    ["--c-ink" as string]: c.ink,
    ["--c-muted" as string]: c.muted,
    ["--c-accent" as string]: c.accent,
    ["--c-accent2" as string]: c.accent2,
    ["--c-on-accent" as string]: isDark(c.accent) ? "#FFFEFA" : "#241C19",
    ["--f-heading" as string]: theme.fonts.heading,
    ["--f-body" as string]: theme.fonts.body,
    ["--f-script" as string]: theme.fonts.script,
    ...(viewportHeight ? { ["--inv-vh" as string]: viewportHeight } : {}),
    background: c.background,
    backgroundImage: TEXTURES[theme.texture],
    color: c.ink,
    fontFamily: theme.fonts.body,
  };
}

