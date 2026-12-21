import type { FontKey } from "./types";

/** CSS font stacks for each template font key (variables come from src/lib/fonts.ts). */
export const FONT_STACKS: Record<FontKey, string> = {
  cormorant: "var(--font-cormorant), 'Cormorant Garamond', Georgia, serif",
  playfair: "var(--font-playfair), 'Playfair Display', Georgia, serif",
  italiana: "var(--font-italiana), Italiana, Georgia, serif",
  bodoni: "var(--font-bodoni), 'Bodoni Moda', Didot, serif",
  marcellus: "var(--font-marcellus-t), Marcellus, Georgia, serif",
  cinzel: "var(--font-cinzel), Cinzel, 'Times New Roman', serif",
  manrope: "var(--font-manrope), Manrope, system-ui, sans-serif",
  dmsans: "var(--font-dmsans), 'DM Sans', system-ui, sans-serif",
  jost: "var(--font-jost-t), Jost, system-ui, sans-serif",
  pinyon: "var(--font-pinyon), 'Pinyon Script', cursive",
  greatvibes: "var(--font-greatvibes), 'Great Vibes', cursive",
  parisienne: "var(--font-parisienne), Parisienne, cursive",
};

export const FONT_LABELS: Record<FontKey, string> = {
  cormorant: "Cormorant Garamond",
  playfair: "Playfair Display",
  italiana: "Italiana",
  bodoni: "Bodoni Moda",
  marcellus: "Marcellus",
  cinzel: "Cinzel",
  manrope: "Manrope",
  dmsans: "DM Sans",
  jost: "Jost",
  pinyon: "Pinyon Script",
  greatvibes: "Great Vibes",
  parisienne: "Parisienne",
};

export const HEADING_FONTS: FontKey[] = ["cormorant", "playfair", "italiana", "bodoni", "marcellus", "cinzel"];
export const BODY_FONTS: FontKey[] = ["manrope", "dmsans", "jost", "cormorant"];
