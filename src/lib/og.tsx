import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

interface OgCardProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  background?: string;
  ink?: string;
  accent?: string;
}

/** Shared share-card artwork: an engraved stationery card, no photography. */
export function ogCard({ eyebrow, title, subtitle, background = "#F8F5EF", ink = "#352B27", accent = "#B49A70" }: OgCardProps) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background, padding: 40 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: `2px solid ${accent}`,
            outline: `1px solid ${accent}`,
            outlineOffset: -14,
            color: ink,
            textAlign: "center",
            padding: 60,
          }}
        >
          <div style={{ fontSize: 22, letterSpacing: 8, textTransform: "uppercase", color: accent }}>{eyebrow}</div>
          <div style={{ marginTop: 30, fontSize: title.length > 26 ? 76 : 96, lineHeight: 1.05, fontFamily: "serif" }}>{title}</div>
          <div style={{ marginTop: 34, width: 120, height: 2, background: accent }} />
          {subtitle && <div style={{ marginTop: 30, fontSize: 30, letterSpacing: 2, opacity: 0.8 }}>{subtitle}</div>}
          <div style={{ position: "absolute", bottom: 30, fontSize: 18, letterSpacing: 6, opacity: 0.55 }}>INVITELYY</div>
        </div>
      </div>
    ),
    OG_SIZE
  );
}
