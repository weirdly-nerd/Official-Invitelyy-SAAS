/**
 * Shared shapes for the template engine.
 *
 * A TemplateConfig is pure data: fonts, colours, layout variants, ornaments
 * and section order. The renderer turns (TemplateConfig + InvitationContent
 * + DesignOverrides) into a guest-facing microsite. New templates are new
 * data — the admin can create one without touching application code.
 */

export const FONT_KEYS = [
  "cormorant",
  "playfair",
  "italiana",
  "bodoni",
  "marcellus",
  "cinzel",
  "manrope",
  "dmsans",
  "jost",
  "pinyon",
  "greatvibes",
  "parisienne",
] as const;
export type FontKey = (typeof FONT_KEYS)[number];

export const HERO_LAYOUTS = ["framed", "split", "fullbleed", "arch", "minimal", "monogram", "portrait"] as const;
export type HeroLayout = (typeof HERO_LAYOUTS)[number];

export const SCHEDULE_LAYOUTS = ["timeline", "cards", "list"] as const;
export type ScheduleLayout = (typeof SCHEDULE_LAYOUTS)[number];

export const GALLERY_LAYOUTS = ["masonry", "grid", "film"] as const;
export type GalleryLayout = (typeof GALLERY_LAYOUTS)[number];

export const ORNAMENTS = ["botanical", "florals", "mandala", "arch", "lotus", "paisley", "line", "none"] as const;
export type Ornament = (typeof ORNAMENTS)[number];

export const BORDERS = ["none", "hairline", "double", "deckle", "inset"] as const;
export type BorderStyle = (typeof BORDERS)[number];

export const IMAGE_SHAPES = ["rect", "arch", "circle", "oval", "polaroid"] as const;
export type ImageShape = (typeof IMAGE_SHAPES)[number];

export const SECTION_KEYS = [
  "hero",
  "couple",
  "countdown",
  "schedule",
  "venue",
  "gallery",
  "message",
  "rsvp",
  "closing",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const OCCASIONS = ["wedding", "engagement", "save-the-date", "reception", "anniversary", "celebration"] as const;
export type Occasion = (typeof OCCASIONS)[number];

export const OCCASION_LABELS: Record<Occasion, string> = {
  wedding: "Wedding",
  engagement: "Engagement",
  "save-the-date": "Save the Date",
  reception: "Reception",
  anniversary: "Anniversary",
  celebration: "Other Celebration",
};

/**
 * Designs that draw the whole invitation themselves. Each id is a folder in
 * public/interactive/templates, shown in a frame instead of the renderer.
 */
export const INTERACTIVE_IDS = [
  "patang",
  "shaadi-express",
  "genda",
  "noor",
  "saat-sur",
  "ek-teeli",
  "deepdaan",
  "pulli",
  "azulejo",
  "antardesi",
  "kasavu",
  "bandhej",
  "first-show",
  "parchin",
  "gaanth",
  "arundhati",
] as const;
export type InteractiveId = (typeof INTERACTIVE_IDS)[number];

export interface TemplateColors {
  /** Page background */
  background: string;
  /** Cards, panels */
  surface: string;
  /** Primary text */
  ink: string;
  /** Secondary text */
  muted: string;
  /** Headings, rules, buttons */
  accent: string;
  /** Second decorative tone */
  accent2: string;
}

export interface TemplateConfig {
  id: string;
  name: string;
  /** Category slugs, first one is the primary category */
  categories: string[];
  /** One line, e.g. "Hand-lettered florals on warm ivory" */
  descriptor: string;
  description: string;
  occasions: Occasion[];
  fonts: { heading: FontKey; body: FontKey; script: FontKey };
  colors: TemplateColors;
  layout: {
    hero: HeroLayout;
    schedule: ScheduleLayout;
    gallery: GalleryLayout;
    imageShape: ImageShape;
    headingCase: "upper" | "title";
    align: "center" | "left";
  };
  ornament: Ornament;
  border: BorderStyle;
  texture: "paper" | "linen" | "none";
  sections: SectionKey[];
  /** Optional uploaded preview; otherwise the live cover is rendered */
  previewImage?: string;
  /** Set for designs that draw themselves; fonts, colours and layout then only describe them */
  interactive?: InteractiveId;
  isNew?: boolean;
  /** Built-in templates ship with the code; admin ones live in the DB */
  source?: "builtin" | "custom";
  active?: boolean;
}

export interface MapPoint {
  lat: number;
  lng: number;
}

export interface InvitationEvent {
  id: string;
  name: string;
  /** yyyy-mm-dd */
  date: string;
  /** HH:mm */
  startTime: string;
  endTime?: string;
  venueName: string;
  venueAddress: string;
  mapUrl?: string;
  /** The spot chosen on the map; directions and the embedded map lead here */
  pin?: MapPoint;
  description?: string;
  photo?: string;
}

export interface DesignOverrides {
  headingFont?: FontKey;
  bodyFont?: FontKey;
  /** Palette preset key or "template" */
  palette?: string;
  accent?: string;
  background?: string;
  ornament?: Ornament;
  border?: BorderStyle;
  imageShape?: ImageShape;
  /** CSS object-position for the couple photo, e.g. "50% 30%" */
  imageFocus?: string;
  density?: "airy" | "balanced" | "compact";
}

export interface InvitationContent {
  occasion: Occasion;
  templateId: string;
  partnerOne: string;
  partnerTwo: string;
  /** The names in the couple's own script, shown by interactive designs */
  partnerOneLocal?: string;
  partnerTwoLocal?: string;
  /** yyyy-mm-dd, the main day used by the countdown */
  weddingDate: string;
  couplePhoto?: string;
  monogram?: string;
  partnerOneFamily?: string;
  partnerTwoFamily?: string;
  invitationMessage?: string;
  story?: string;
  personalMessage?: string;
  hashtag?: string;
  events: InvitationEvent[];
  gallery: string[];
  design: DesignOverrides;
  showRsvp: boolean;
  showCountdown: boolean;
  showMap: boolean;
  showGallery: boolean;
}

/** Everything the renderer needs once overrides are merged in. */
export interface ResolvedTheme {
  colors: TemplateColors;
  fonts: { heading: string; body: string; script: string };
  layout: TemplateConfig["layout"];
  ornament: Ornament;
  border: BorderStyle;
  texture: TemplateConfig["texture"];
  imageFocus: string;
  density: "airy" | "balanced" | "compact";
}
