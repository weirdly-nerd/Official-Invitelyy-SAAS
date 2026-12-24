import { PALETTE_PRESETS } from "./catalog";
import { FONT_STACKS } from "./fonts";
import type { DesignOverrides, InvitationEvent, ResolvedTheme, TemplateConfig } from "./types";

const HEX = /^#[0-9a-f]{6}$/i;

/** Merge a template with the couple's design choices into concrete tokens. */
export function resolveTheme(template: TemplateConfig, design: DesignOverrides = {}): ResolvedTheme {
  const preset = design.palette && design.palette !== "template" ? PALETTE_PRESETS[design.palette] : undefined;
  const base = preset ? preset.colors : template.colors;
  const colors = {
    ...base,
    accent: design.accent && HEX.test(design.accent) ? design.accent : base.accent,
    background: design.background && HEX.test(design.background) ? design.background : base.background,
  };

  return {
    colors,
    fonts: {
      heading: FONT_STACKS[design.headingFont ?? template.fonts.heading],
      body: FONT_STACKS[design.bodyFont ?? template.fonts.body],
      script: FONT_STACKS[template.fonts.script],
    },
    layout: { ...template.layout, imageShape: design.imageShape ?? template.layout.imageShape },
    ornament: design.ornament ?? template.ornament,
    border: design.border ?? template.border,
    texture: template.texture,
    imageFocus: design.imageFocus || "50% 35%",
    density: design.density ?? "balanced",
  };
}

/** Is a colour dark enough that light text should sit on it? */
export function isDark(hex: string): boolean {
  if (!HEX.test(hex)) return false;
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 110;
}

function toDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatLongDate(iso: string): string {
  const date = toDate(iso);
  if (!date) return "";
  return date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function formatShortDate(iso: string): string {
  const date = toDate(iso);
  if (!date) return "";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** "13 · 02 · 2027" — the engraved-card style date. */
export function formatDotDate(iso: string): string {
  const date = toDate(iso);
  if (!date) return "";
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${dd} · ${mm} · ${date.getUTCFullYear()}`;
}

export function formatTime(hhmm?: string): string {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return "";
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour} ${suffix}` : `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatTimeRange(event: Pick<InvitationEvent, "startTime" | "endTime">): string {
  const start = formatTime(event.startTime);
  const end = formatTime(event.endTime);
  return end ? `${start} – ${end}` : start;
}

export function monogramFor(a: string, b: string, given?: string): string {
  if (given && given.trim()) return given.trim().slice(0, 6);
  const first = (a.trim()[0] || "").toUpperCase();
  const second = (b.trim()[0] || "").toUpperCase();
  return first && second ? `${first}&${second}` : first || second || "";
}

type Venue = Pick<InvitationEvent, "venueName" | "venueAddress" | "pin">;

/** Is there anything to show guests on a map? */
export function hasVenue(event: Venue): boolean {
  return Boolean(event.venueName || event.venueAddress || event.pin);
}

/** What to ask Google Maps for: the exact pin when there is one, otherwise the written venue. */
function mapQuery({ pin, venueName, venueAddress }: Venue): string {
  return encodeURIComponent(pin ? `${pin.lat},${pin.lng}` : [venueName, venueAddress].filter(Boolean).join(", "));
}

export function mapSearchUrl(event: Venue & Pick<InvitationEvent, "mapUrl">): string {
  if (event.mapUrl && /^https:\/\//.test(event.mapUrl)) return event.mapUrl;
  return `https://www.google.com/maps/search/?api=1&query=${mapQuery(event)}`;
}

export function directionsUrl(event: Venue): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${mapQuery(event)}`;
}

/** Keyless Google Maps embed for a venue. */
export function mapEmbedUrl(event: Venue): string {
  return `https://maps.google.com/maps?q=${mapQuery(event)}&z=15&output=embed`;
}

export function coupleNames(a: string, b: string, joiner = "&"): string {
  const first = a.trim() || "Partner One";
  const second = b.trim() || "Partner Two";
  return `${first} ${joiner} ${second}`;
}

/** The event guests most need directions for: the main ceremony or the first one. */
export function primaryEvent(events: InvitationEvent[]): InvitationEvent | undefined {
  return (
    events.find((e) => /wedding|vivah|muhurtham|nikah|matrimony|ceremony|pheras/i.test(e.name)) ?? events[0]
  );
}
