import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { BorderStyle, ImageShape, Ornament as OrnamentKind } from "@/lib/invite/types";

/* ───────────────────────── Ornaments ─────────────────────────
   Fine line art drawn with currentColor, so every template tints
   them with its own accent. Two forms: a wide "divider" and a
   compact "crest" that sits above a heading.                    */

function Leaf({ x, y, flip, scale = 1 }: { x: number; y: number; flip?: boolean; scale?: number }) {
  const d = flip ? "M0 0 q7 9 15 7 q-4 -8 -15 -7z" : "M0 0 q7 -9 15 -7 q-4 8 -15 7z";
  return <path d={d} transform={`translate(${x} ${y}) scale(${scale})`} />;
}

function Botanical({ crest }: { crest?: boolean }) {
  if (crest) {
    return (
      <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth={1} aria-hidden="true">
        <path d="M40 74 C40 52 40 30 40 8" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <Leaf x={40} y={64 - i * 12} />
            <Leaf x={40} y={58 - i * 12} flip scale={-1} />
          </g>
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 40" fill="none" stroke="currentColor" strokeWidth={1} aria-hidden="true">
      <path d="M6 22 C60 14 160 14 214 22" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Leaf key={i} x={18 + i * 22} y={i % 2 ? 19 : 18} flip={i % 2 === 1} />
      ))}
      <circle cx="110" cy="17" r="2.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Petal({ angle, r = 1 }: { angle: number; r?: number }) {
  return <path d="M0 0 C5 -9 13 -9 15 0 C13 9 5 9 0 0Z" transform={`rotate(${angle}) scale(${r})`} />;
}

function Bloom({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <Petal key={a} angle={a} />
      ))}
      {[30, 90, 150, 210, 270, 330].map((a) => (
        <Petal key={a} angle={a} r={0.62} />
      ))}
      <circle r="2.4" />
    </g>
  );
}

function Florals({ crest }: { crest?: boolean }) {
  if (crest) {
    return (
      <svg viewBox="0 0 90 70" fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden="true">
        <Bloom x={45} y={32} size={1.15} />
        <Bloom x={22} y={42} size={0.6} />
        <Bloom x={68} y={42} size={0.6} />
        <path d="M30 52 C38 60 52 60 60 52" />
        <Leaf x={14} y={52} />
        <Leaf x={76} y={52} flip scale={-1} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 44" fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden="true">
      <path d="M8 24 C60 18 92 22 104 24 M136 24 C148 22 180 18 232 24" />
      <Bloom x={120} y={22} size={0.95} />
      <Bloom x={92} y={26} size={0.45} />
      <Bloom x={148} y={26} size={0.45} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Leaf x={26 + i * 20} y={21} />
          <Leaf x={200 - i * 20} y={21} flip scale={-1} />
        </g>
      ))}
    </svg>
  );
}

function Mandala({ crest }: { crest?: boolean }) {
  const ring = (count: number, radius: number, scale: number) =>
    Array.from({ length: count }, (_, i) => {
      const a = (360 / count) * i;
      return <path key={`${radius}-${i}`} d="M0 0 C4 -6 10 -6 12 0 C10 6 4 6 0 0Z" transform={`rotate(${a}) translate(${radius} 0) scale(${scale})`} />;
    });
  const art = (
    <g>
      {ring(16, 22, 1.1)}
      {ring(8, 10, 0.9)}
      <circle r="38" />
      <circle r="35" strokeDasharray="1 3" />
      <circle r="8" />
      <circle r="2.5" fill="currentColor" stroke="none" />
    </g>
  );
  if (crest) {
    return (
      <svg viewBox="-42 -42 84 84" fill="none" stroke="currentColor" strokeWidth={0.8} aria-hidden="true">
        {art}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 44" fill="none" stroke="currentColor" strokeWidth={0.8} aria-hidden="true">
      <path d="M10 22 H92 M148 22 H230" />
      <path d="M92 22 l6 -4 l6 4 l-6 4z M136 22 l6 -4 l6 4 l-6 4z" />
      <g transform="translate(120 22) scale(0.46)">{art}</g>
    </svg>
  );
}

function LotusShape() {
  return (
    <g>
      <path d="M50 60 C44 44 44 28 50 14 C56 28 56 44 50 60Z" />
      <path d="M50 60 C38 52 30 40 28 26 C40 30 48 42 50 60Z" />
      <path d="M50 60 C62 52 70 40 72 26 C60 30 52 42 50 60Z" />
      <path d="M50 60 C32 58 18 50 11 38 C28 38 42 46 50 60Z" />
      <path d="M50 60 C68 58 82 50 89 38 C72 38 58 46 50 60Z" />
      <path d="M26 66 H74" />
      <path d="M34 71 H66" strokeDasharray="1 3" />
    </g>
  );
}

function Lotus({ crest }: { crest?: boolean }) {
  if (crest) {
    return (
      <svg viewBox="0 0 100 76" fill="none" stroke="currentColor" strokeWidth={1} aria-hidden="true">
        <LotusShape />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 44" fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden="true">
      <path d="M8 30 H96 M144 30 H232" />
      <circle cx="90" cy="30" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="150" cy="30" r="1.8" fill="currentColor" stroke="none" />
      <g transform="translate(96 -4) scale(0.48)">
        <LotusShape />
      </g>
    </svg>
  );
}

function PaisleyShape() {
  return (
    <g>
      <path d="M30 62 C12 60 6 40 16 26 C26 12 48 14 48 32 C48 46 32 48 32 38 C32 32 40 31 41 36" />
      <path d="M30 62 C40 60 50 50 52 40" />
      <path d="M22 44 C20 36 24 28 30 25" strokeDasharray="1 2.5" />
      <circle cx="24" cy="50" r="1.4" fill="currentColor" stroke="none" />
    </g>
  );
}

function Paisley({ crest }: { crest?: boolean }) {
  if (crest) {
    return (
      <svg viewBox="0 0 120 70" fill="none" stroke="currentColor" strokeWidth={1} aria-hidden="true">
        <g transform="translate(4 0)">
          <PaisleyShape />
        </g>
        <g transform="translate(116 0) scale(-1 1)">
          <PaisleyShape />
        </g>
        <circle cx="60" cy="40" r="3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 44" fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden="true">
      <path d="M8 22 H84 M156 22 H232" />
      <g transform="translate(86 -6) scale(0.6)">
        <PaisleyShape />
      </g>
      <g transform="translate(154 -6) scale(-0.6 0.6)">
        <PaisleyShape />
      </g>
      <circle cx="120" cy="22" r="2.2" />
    </svg>
  );
}

function ArchShape() {
  return (
    <g>
      <path d="M12 92 V48 C12 24 30 10 50 4 C70 10 88 24 88 48 V92" />
      <path d="M22 92 V50 C22 32 36 20 50 15 C64 20 78 32 78 50 V92" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <circle key={i} cx={22 + i * 9.3} cy={Math.abs(3 - i) * 5 + 24} r="1.3" fill="currentColor" stroke="none" />
      ))}
    </g>
  );
}

function Arch({ crest }: { crest?: boolean }) {
  if (crest) {
    return (
      <svg viewBox="0 0 100 96" fill="none" stroke="currentColor" strokeWidth={1} aria-hidden="true">
        <ArchShape />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 44" fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden="true">
      <path d="M8 38 H100 M140 38 H232" />
      <g transform="translate(101 -2) scale(0.38 0.42)">
        <ArchShape />
      </g>
    </svg>
  );
}

function Rule({ crest }: { crest?: boolean }) {
  return (
    <svg viewBox={crest ? "0 0 120 20" : "0 0 240 20"} fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden="true">
      {crest ? (
        <>
          <path d="M10 10 H52 M68 10 H110" />
          <path d="M60 5 l5 5 -5 5 -5 -5z" />
        </>
      ) : (
        <>
          <path d="M20 10 H110 M130 10 H220" />
          <path d="M120 5 l5 5 -5 5 -5 -5z" />
        </>
      )}
    </svg>
  );
}

export function Ornament({
  kind,
  variant = "divider",
  className,
  style,
}: {
  kind: OrnamentKind;
  variant?: "divider" | "crest";
  className?: string;
  style?: CSSProperties;
}) {
  const crest = variant === "crest";
  const art = {
    botanical: <Botanical crest={crest} />,
    florals: <Florals crest={crest} />,
    mandala: <Mandala crest={crest} />,
    lotus: <Lotus crest={crest} />,
    paisley: <Paisley crest={crest} />,
    arch: <Arch crest={crest} />,
    line: <Rule crest={crest} />,
    none: null,
  }[kind];
  if (!art) return null;
  return (
    <div className={className} style={{ color: "var(--c-accent)", ...style }}>
      {art}
    </div>
  );
}

/* ───────────────────────── Image frames ───────────────────────── */

const SHAPE_STYLE: Record<ImageShape, CSSProperties> = {
  rect: { borderRadius: 3 },
  arch: { borderRadius: "50% 50% 3px 3px / 34% 34% 3px 3px" },
  circle: { borderRadius: "50%", aspectRatio: "1 / 1" },
  oval: { borderRadius: "50%" },
  polaroid: { borderRadius: 2 },
};

export function PhotoFrame({
  src,
  alt,
  shape,
  focus = "50% 35%",
  className,
  style,
  sizes = "(max-width: 768px) 90vw, 480px",
  priority,
}: {
  src?: string;
  alt: string;
  shape: ImageShape;
  focus?: string;
  className?: string;
  style?: CSSProperties;
  sizes?: string;
  priority?: boolean;
}) {
  const isPolaroid = shape === "polaroid";
  const inner = (
    <div className="relative h-full w-full overflow-hidden" style={SHAPE_STYLE[shape]}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="photo-warm object-cover" style={{ objectPosition: focus }} />
      ) : (
        <div className="grid h-full w-full place-items-center" style={{ background: "var(--c-surface)", color: "var(--c-muted)" }}>
          <span className="px-4 text-center text-[11px] uppercase tracking-[0.2em]">Your photograph</span>
        </div>
      )}
    </div>
  );
  if (isPolaroid) {
    return (
      <div
        className={className}
        style={{ background: "#FFFEFA", padding: "5% 5% 16%", boxShadow: "0 18px 40px -22px rgba(53,43,39,.45)", ...style }}
      >
        {inner}
      </div>
    );
  }
  return (
    <div className={className} style={style}>
      {inner}
    </div>
  );
}

/* ───────────────────────── Frames & headings ───────────────────────── */

export function BorderFrame({ border, children, className = "" }: { border: BorderStyle; children: ReactNode; className?: string }) {
  if (border === "none") return <div className={className}>{children}</div>;
  const line = "color-mix(in srgb, var(--c-accent) 55%, transparent)";
  if (border === "double") {
    return (
      <div className={`relative ${className}`} style={{ border: `1px solid ${line}`, padding: 6 }}>
        <div className="h-full" style={{ border: `1px solid ${line}` }}>
          {children}
        </div>
      </div>
    );
  }
  if (border === "inset") {
    return (
      <div className={`relative ${className}`} style={{ border: `1px solid ${line}` }}>
        {(["left-0 top-0", "right-0 top-0", "left-0 bottom-0", "right-0 bottom-0"] as const).map((pos) => (
          <span
            key={pos}
            aria-hidden="true"
            className={`absolute ${pos} h-3 w-3`}
            style={{ background: "var(--c-bg)", border: `1px solid ${line}`, margin: -6, transform: "rotate(45deg)" }}
          />
        ))}
        {children}
      </div>
    );
  }
  if (border === "deckle") {
    return (
      <div
        className={className}
        style={{
          border: `1px solid ${line}`,
          borderRadius: "3px 9px 4px 11px / 10px 4px 12px 3px",
          boxShadow: "0 1px 0 rgba(255,255,255,.6) inset",
        }}
      >
        {children}
      </div>
    );
  }
  return (
    <div className={className} style={{ border: `1px solid ${line}` }}>
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  ornament,
  align,
  upper,
}: {
  eyebrow?: string;
  title: string;
  ornament: OrnamentKind;
  align: "center" | "left";
  upper: boolean;
}) {
  return (
    <header className={align === "center" ? "mx-auto text-center" : "text-left"}>
      {eyebrow && (
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.3em]" style={{ color: "var(--c-accent)", fontFamily: "var(--f-body)" }}>
          {eyebrow}
        </p>
      )}
      <h2
        className="mt-3 text-[clamp(30px,6vw,46px)] leading-[1.08]"
        style={{
          fontFamily: "var(--f-heading)",
          color: "var(--c-ink)",
          textTransform: upper ? "uppercase" : "none",
          letterSpacing: upper ? "0.08em" : "-0.01em",
          fontSize: upper ? "clamp(24px,4.6vw,34px)" : undefined,
        }}
      >
        {title}
      </h2>
      {ornament !== "none" && <Ornament kind={ornament} className={`mt-4 w-[150px] ${align === "center" ? "mx-auto" : ""}`} />}
    </header>
  );
}
