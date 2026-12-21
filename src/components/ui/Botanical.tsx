import type { CSSProperties } from "react";

interface BotanicalProps {
  className?: string;
  style?: CSSProperties;
  /** Mirror horizontally for the opposite corner */
  flip?: boolean;
}

/** A fine-line olive sprig for page corners. Purely decorative. */
export function BotanicalSprig({ className = "", style, flip }: BotanicalProps) {
  const leaves = [
    [62, 210, -38],
    [80, 182, 30],
    [92, 150, -42],
    [110, 124, 26],
    [118, 92, -46],
    [138, 70, 22],
    [142, 40, -50],
  ];
  return (
    <svg
      viewBox="0 0 220 260"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className={className}
      style={{ transform: flip ? "scaleX(-1)" : undefined, ...style }}
      aria-hidden="true"
    >
      <path d="M20 258 C70 200 110 140 160 10" />
      {leaves.map(([x, y, r], i) => (
        <path key={i} d="M0 0 C10 -12 30 -14 42 -6 C30 4 12 8 0 0Z" transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      <circle cx="160" cy="10" r="2.5" fill="currentColor" stroke="none" />
      <path d="M96 140 C130 132 158 140 182 158" />
      {[0, 1, 2].map((i) => (
        <path key={`b${i}`} d="M0 0 C8 -9 22 -10 30 -4 C22 3 9 6 0 0Z" transform={`translate(${120 + i * 22} ${136 + i * 6}) rotate(${-20 + i * 14})`} />
      ))}
    </svg>
  );
}

/** A single flower head with stem, used for small accents. */
export function BotanicalBloom({ className = "", style }: BotanicalProps) {
  return (
    <svg viewBox="0 0 120 160" fill="none" stroke="currentColor" strokeWidth="1" className={className} style={style} aria-hidden="true">
      <path d="M60 158 C58 120 62 90 60 62" />
      <path d="M60 120 C44 112 34 98 32 84 C46 88 56 100 60 120Z" />
      <path d="M60 104 C76 96 86 82 88 68 C74 72 64 84 60 104Z" />
      <g transform="translate(60 40)">
        {[0, 51, 102, 153, 204, 255, 306].map((a) => (
          <path key={a} d="M0 0 C6 -10 16 -12 22 0 C16 12 6 10 0 0Z" transform={`rotate(${a})`} />
        ))}
        <circle r="5" />
        <circle r="1.6" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}
