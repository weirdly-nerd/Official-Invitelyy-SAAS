import type { InvitationContent, InvitationEvent, MapPoint, Occasion } from "./types";

export const DRAFT_KEY = "invitelyy:draft:v1";

export const EVENT_PRESETS: Record<Occasion, string[]> = {
  wedding: ["Haldi", "Mehendi", "Sangeet", "Wedding Ceremony", "Reception"],
  engagement: ["Ring Ceremony", "Dinner & Dancing"],
  "save-the-date": ["The Wedding Weekend"],
  reception: ["Reception"],
  anniversary: ["Anniversary Dinner"],
  celebration: ["The Celebration"],
};

export const EVENT_SUGGESTIONS = [
  "Haldi",
  "Mehendi",
  "Sangeet",
  "Wedding Ceremony",
  "Reception",
  "Nikah",
  "Walima",
  "Muhurtham",
  "Holy Matrimony",
  "Cocktail Night",
  "Ganesh Puja",
  "Tilak",
];

let seq = 0;
export function newEventId(): string {
  seq += 1;
  return `e${Date.now().toString(36)}${seq}`;
}

export function newEvent(name = "", date = ""): InvitationEvent {
  return { id: newEventId(), name, date, startTime: "", endTime: "", venueName: "", venueAddress: "", mapUrl: "", description: "" };
}

/** What the map found at the spot the couple chose. */
export interface PickedVenue extends MapPoint {
  /** Empty unless the spot is a named venue */
  name: string;
  address: string;
}

/**
 * Puts a spot chosen on the map on an event. Empty details are always filled
 * in; ones that are already written change only when `replaceDetails` is set.
 */
export function withPin(event: InvitationEvent, { lat, lng, name, address }: PickedVenue, replaceDetails: boolean): InvitationEvent {
  const choose = (written: string, found: string) => (found && (replaceDetails || !written.trim()) ? found : written);
  return {
    ...event,
    pin: { lat, lng },
    mapUrl: "",
    venueName: choose(event.venueName, name),
    venueAddress: choose(event.venueAddress, address),
  };
}

export function blankContent(templateId: string, occasion: Occasion = "wedding"): InvitationContent {
  return {
    occasion,
    templateId,
    partnerOne: "",
    partnerTwo: "",
    weddingDate: "",
    couplePhoto: "",
    monogram: "",
    partnerOneFamily: "",
    partnerTwoFamily: "",
    invitationMessage: "Together with our families, we invite you to celebrate the beginning of our forever.",
    story: "",
    personalMessage: "Your presence will make our celebration even more special. We cannot wait to share these moments with you.",
    hashtag: "",
    events: EVENT_PRESETS[occasion].slice(0, occasion === "wedding" ? 2 : 1).map((n) => newEvent(n)),
    gallery: [],
    design: {},
    showRsvp: true,
    showCountdown: true,
    showMap: true,
    showGallery: true,
  };
}

/** "Riya & Aryan" → "riya-and-aryan" */
export function suggestSlug(a: string, b: string): string {
  const clean = (s: string) =>
    s
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  const parts = [clean(a), clean(b)].filter(Boolean);
  return parts.join("-and-").slice(0, 60) || "our-celebration";
}

/** Fills placeholders so the preview never looks empty while typing. */
export function withPreviewFallbacks(c: InvitationContent): InvitationContent {
  return {
    ...c,
    partnerOne: c.partnerOne || "Riya",
    partnerTwo: c.partnerTwo || "Aryan",
    weddingDate: c.weddingDate || c.events.find((e) => e.date)?.date || "2027-02-13",
  };
}

/** Which details still block publishing. */
export function missingForPublish(c: InvitationContent): string[] {
  const missing: string[] = [];
  if (!c.partnerOne.trim()) missing.push("Partner one's name");
  if (!c.partnerTwo.trim()) missing.push("Partner two's name");
  if (!c.weddingDate) missing.push("The main date");
  if (!c.events.some((e) => e.name.trim())) missing.push("At least one event");
  return missing;
}
