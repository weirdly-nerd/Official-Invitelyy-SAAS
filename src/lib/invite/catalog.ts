import { INTERACTIVE_TEMPLATES } from "./interactive-catalog";
import type { SectionKey, TemplateColors, TemplateConfig } from "./types";

export interface CategoryDef {
  slug: string;
  name: string;
}

/** Category order follows the brief; "all" is a filter, not a tag. */
export const DEFAULT_CATEGORIES: CategoryDef[] = [
  { slug: "traditional", name: "Traditional" },
  { slug: "minimalist", name: "Minimalist" },
  { slug: "floral", name: "Floral" },
  { slug: "royal", name: "Royal" },
  { slug: "contemporary", name: "Contemporary" },
  { slug: "destination", name: "Destination Wedding" },
  { slug: "indian", name: "Indian Wedding" },
  { slug: "south-indian", name: "South Indian Wedding" },
  { slug: "rajasthani", name: "Rajasthani Wedding" },
  { slug: "muslim", name: "Muslim Wedding" },
  { slug: "christian", name: "Christian Wedding" },
  { slug: "engagement", name: "Engagement" },
  { slug: "save-the-date", name: "Save the Date" },
  { slug: "interactive", name: "Interactive" },
];

const ALL: SectionKey[] = ["hero", "couple", "countdown", "schedule", "venue", "gallery", "message", "rsvp", "closing"];

export const BUILTIN_TEMPLATES: TemplateConfig[] = [
  {
    id: "the-ivory-affair",
    name: "The Ivory Affair",
    categories: ["minimalist", "contemporary", "christian"],
    descriptor: "Double-ruled frame, Italiana capitals, quiet gold",
    description:
      "A restrained, gallery-like invitation: tall Italiana capitals inside a double-ruled frame, an oval portrait and generous white space.",
    occasions: ["wedding", "engagement", "reception", "anniversary"],
    fonts: { heading: "italiana", body: "dmsans", script: "parisienne" },
    colors: { background: "#F8F5EF", surface: "#FFFEFA", ink: "#352B27", muted: "#77706A", accent: "#B49A70", accent2: "#E9DDC9" },
    layout: { hero: "framed", schedule: "list", gallery: "grid", imageShape: "oval", headingCase: "upper", align: "center" },
    ornament: "line",
    border: "double",
    texture: "paper",
    sections: ALL,
    source: "builtin",
  },
  {
    id: "garden-of-forever",
    name: "Garden of Forever",
    categories: ["floral", "christian", "destination"],
    descriptor: "Arched portrait wrapped in hand-drawn greenery",
    description:
      "An English-garden feel: an arched couple portrait framed by line-drawn olive leaves, sage accents and a vine timeline for the day.",
    occasions: ["wedding", "engagement", "save-the-date"],
    fonts: { heading: "cormorant", body: "manrope", script: "pinyon" },
    colors: { background: "#F3F1E8", surface: "#FBFAF5", ink: "#38392F", muted: "#6E7062", accent: "#7E8A6E", accent2: "#C9A6A0" },
    layout: { hero: "arch", schedule: "timeline", gallery: "masonry", imageShape: "arch", headingCase: "title", align: "center" },
    ornament: "botanical",
    border: "none",
    texture: "linen",
    sections: ALL,
    source: "builtin",
  },
  {
    id: "the-royal-invitation",
    name: "The Royal Invitation",
    categories: ["royal", "indian", "rajasthani"],
    descriptor: "Evening espresso, gilded monogram, mandala crest",
    description:
      "A nocturnal palace invitation: a gilded monogram on deep espresso, an engraved mandala crest and ceremony cards set like court notices.",
    occasions: ["wedding", "reception"],
    fonts: { heading: "cinzel", body: "cormorant", script: "greatvibes" },
    colors: { background: "#2C2320", surface: "#382D29", ink: "#F1E6D2", muted: "#C2B49E", accent: "#C9A96E", accent2: "#8E5B4E" },
    layout: { hero: "monogram", schedule: "cards", gallery: "film", imageShape: "circle", headingCase: "upper", align: "center" },
    ornament: "mandala",
    border: "inset",
    texture: "none",
    sections: ["hero", "countdown", "couple", "schedule", "venue", "gallery", "message", "rsvp", "closing"],
    source: "builtin",
  },
  {
    id: "petals-and-promises",
    name: "Petals & Promises",
    categories: ["floral", "engagement", "contemporary"],
    descriptor: "Blush florals, deckled edges, a full-height portrait",
    description:
      "Soft and romantic: a full-height portrait on blush paper with deckled edges, scattered peonies and Playfair italics.",
    occasions: ["engagement", "wedding", "save-the-date"],
    fonts: { heading: "playfair", body: "dmsans", script: "parisienne" },
    colors: { background: "#FAF2EF", surface: "#FFFBF9", ink: "#45322E", muted: "#86716C", accent: "#B07F78", accent2: "#A7AD98" },
    layout: { hero: "portrait", schedule: "cards", gallery: "masonry", imageShape: "rect", headingCase: "title", align: "center" },
    ornament: "florals",
    border: "deckle",
    texture: "paper",
    sections: ["hero", "couple", "schedule", "countdown", "gallery", "venue", "message", "rsvp", "closing"],
    source: "builtin",
  },
  {
    id: "a-golden-beginning",
    name: "A Golden Beginning",
    categories: ["traditional", "indian"],
    descriptor: "Champagne paper, lotus crest, Marcellus capitals",
    description:
      "A traditional Hindu wedding card brought to life: a lotus crest, champagne stock, double gold rules and a ceremony timeline from haldi to vidaai.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "marcellus", body: "manrope", script: "pinyon" },
    colors: { background: "#F5ECDC", surface: "#FBF6EC", ink: "#3E2E22", muted: "#7C6A58", accent: "#A8834E", accent2: "#7A4E3A" },
    layout: { hero: "framed", schedule: "timeline", gallery: "grid", imageShape: "arch", headingCase: "upper", align: "center" },
    ornament: "lotus",
    border: "double",
    texture: "paper",
    sections: ALL,
    source: "builtin",
  },
  {
    id: "the-modern-vow",
    name: "The Modern Vow",
    categories: ["contemporary", "minimalist", "destination"],
    descriptor: "Split layout, Bodoni contrast, left-aligned editorial",
    description:
      "Editorial and graphic: a split cover with the portrait on one side, high-contrast Bodoni type and a left-aligned, magazine-style schedule.",
    occasions: ["wedding", "engagement", "reception", "celebration"],
    fonts: { heading: "bodoni", body: "jost", script: "parisienne" },
    colors: { background: "#FFFEFA", surface: "#F4F1EB", ink: "#1F1A18", muted: "#6C6560", accent: "#1F1A18", accent2: "#A7AD98" },
    layout: { hero: "split", schedule: "list", gallery: "grid", imageShape: "rect", headingCase: "upper", align: "left" },
    ornament: "none",
    border: "none",
    texture: "none",
    sections: ["hero", "couple", "schedule", "venue", "countdown", "gallery", "rsvp", "message", "closing"],
    source: "builtin",
  },
  {
    id: "the-heritage-collection",
    name: "The Heritage Collection",
    categories: ["traditional", "south-indian"],
    descriptor: "Temple-arch portrait, paisley borders, warm teak",
    description:
      "Rooted in South Indian tradition: a temple-arch portrait, paisley-bordered panels in teak and sage, and ceremony cards for muhurtham and reception.",
    occasions: ["wedding", "reception"],
    fonts: { heading: "cormorant", body: "dmsans", script: "greatvibes" },
    colors: { background: "#F2EADC", surface: "#FAF5EA", ink: "#3B2A1F", muted: "#7A6756", accent: "#7D5A3C", accent2: "#8C9478" },
    layout: { hero: "arch", schedule: "cards", gallery: "masonry", imageShape: "arch", headingCase: "upper", align: "center" },
    ornament: "paisley",
    border: "inset",
    texture: "linen",
    sections: ALL,
    source: "builtin",
  },
  {
    id: "sunset-in-udaipur",
    name: "Sunset in Udaipur",
    categories: ["destination", "rajasthani", "royal"],
    descriptor: "Full-bleed lake-palace photograph, terracotta warmth",
    description:
      "For a destination celebration: a full-bleed photograph under soft dusk light, scalloped jharokha arches and a weekend itinerary.",
    occasions: ["wedding", "save-the-date", "celebration"],
    fonts: { heading: "playfair", body: "manrope", script: "pinyon" },
    colors: { background: "#F6ECE2", surface: "#FCF6F0", ink: "#3F2C25", muted: "#826A5E", accent: "#A86F58", accent2: "#C9A6A0" },
    layout: { hero: "fullbleed", schedule: "timeline", gallery: "film", imageShape: "rect", headingCase: "title", align: "center" },
    ornament: "arch",
    border: "hairline",
    texture: "none",
    sections: ALL,
    source: "builtin",
  },
  {
    id: "the-eternal-bloom",
    name: "The Eternal Bloom",
    categories: ["floral", "muslim"],
    descriptor: "Sage paper, climbing florals, an oval frame",
    description:
      "Graceful and calm: deep sage on pale paper, climbing florals, an oval portrait and gentle cards for nikah, walima and mehendi.",
    occasions: ["wedding", "engagement", "reception"],
    fonts: { heading: "cormorant", body: "dmsans", script: "parisienne" },
    colors: { background: "#EFF0E8", surface: "#F8F8F3", ink: "#2F342B", muted: "#6B7064", accent: "#6F7A64", accent2: "#C9A6A0" },
    layout: { hero: "framed", schedule: "cards", gallery: "grid", imageShape: "oval", headingCase: "title", align: "center" },
    ornament: "florals",
    border: "hairline",
    texture: "linen",
    sections: ALL,
    source: "builtin",
  },
  {
    id: "a-celebration-of-us",
    name: "A Celebration of Us",
    categories: ["contemporary", "save-the-date", "destination"],
    descriptor: "Polaroid snapshots, beige stock, relaxed script",
    description:
      "Personal and relaxed: polaroid-style snapshots on beige stock, a handwritten script and a left-leaning layout that reads like a scrapbook.",
    occasions: ["save-the-date", "wedding", "anniversary", "celebration"],
    fonts: { heading: "playfair", body: "manrope", script: "greatvibes" },
    colors: { background: "#EDE5DA", surface: "#F7F2EA", ink: "#352B27", muted: "#72675F", accent: "#352B27", accent2: "#B49A70" },
    layout: { hero: "portrait", schedule: "list", gallery: "masonry", imageShape: "polaroid", headingCase: "title", align: "left" },
    ornament: "line",
    border: "none",
    texture: "paper",
    sections: ["hero", "couple", "gallery", "schedule", "countdown", "venue", "message", "rsvp", "closing"],
    source: "builtin",
  },
  {
    id: "the-minimal-chapter",
    name: "The Minimal Chapter",
    categories: ["minimalist", "engagement", "save-the-date"],
    descriptor: "Typographic, light Cormorant, a single hairline",
    description:
      "Almost nothing, beautifully set: light Cormorant on warm white, a single hairline, a small circular portrait and lots of air.",
    occasions: ["engagement", "save-the-date", "wedding", "anniversary"],
    fonts: { heading: "cormorant", body: "jost", script: "parisienne" },
    colors: { background: "#FFFEFA", surface: "#F8F5EF", ink: "#55504B", muted: "#8A847E", accent: "#8E957E", accent2: "#C9A6A0" },
    layout: { hero: "minimal", schedule: "list", gallery: "grid", imageShape: "circle", headingCase: "title", align: "left" },
    ornament: "none",
    border: "hairline",
    texture: "none",
    sections: ["hero", "message", "schedule", "countdown", "venue", "couple", "gallery", "rsvp", "closing"],
    source: "builtin",
  },
  {
    id: "the-sacred-union",
    name: "The Sacred Union",
    categories: ["traditional", "royal", "indian"],
    descriptor: "Engraved mandala, double rules, ceremonial order",
    description:
      "Ceremonial and grand: an engraved mandala crest above the monogram, double gold rules, and a stately timeline for every ritual.",
    occasions: ["wedding", "reception", "engagement"],
    fonts: { heading: "cinzel", body: "cormorant", script: "pinyon" },
    colors: { background: "#F4EDE1", surface: "#FBF7EF", ink: "#3A2A22", muted: "#7B6858", accent: "#8A6A43", accent2: "#9C6B5E" },
    layout: { hero: "monogram", schedule: "timeline", gallery: "masonry", imageShape: "arch", headingCase: "upper", align: "center" },
    ornament: "mandala",
    border: "double",
    texture: "paper",
    sections: ALL,
    source: "builtin",
  },
  ...INTERACTIVE_TEMPLATES,
];

/** Colour presets offered in the builder's Design step. */
export const PALETTE_PRESETS: Record<string, { label: string; colors: TemplateColors }> = {
  ivory: {
    label: "Warm Ivory",
    colors: { background: "#F8F5EF", surface: "#FFFEFA", ink: "#352B27", muted: "#77706A", accent: "#B49A70", accent2: "#E9DDC9" },
  },
  champagne: {
    label: "Champagne",
    colors: { background: "#F1E8D8", surface: "#FAF5EB", ink: "#3A2D24", muted: "#7A6A5A", accent: "#9E7E52", accent2: "#C9A6A0" },
  },
  sage: {
    label: "Muted Sage",
    colors: { background: "#EEF0E8", surface: "#F8F8F2", ink: "#2F342B", muted: "#6A6F62", accent: "#6F7A64", accent2: "#C9A6A0" },
  },
  rose: {
    label: "Dusty Rose",
    colors: { background: "#F7EEEB", surface: "#FFFAF8", ink: "#46322E", muted: "#86716C", accent: "#A9776F", accent2: "#A7AD98" },
  },
  evening: {
    label: "Evening Espresso",
    colors: { background: "#2C2320", surface: "#382D29", ink: "#F1E6D2", muted: "#C2B49E", accent: "#C9A96E", accent2: "#8E5B4E" },
  },
};

export const ACCENT_SWATCHES = ["#B49A70", "#A8834E", "#6F7A64", "#A9776F", "#7D5A3C", "#352B27", "#8E5B4E", "#55504B"];

/** Old static HTML themes that existing invitations may still use. */
export const LEGACY_TEMPLATE_IDS = ["royal-burgundy", "royal-gateway", "royal-lotus"];
