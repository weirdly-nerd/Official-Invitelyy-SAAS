import { z } from "zod";
import {
  BORDERS,
  FONT_KEYS,
  GALLERY_LAYOUTS,
  HERO_LAYOUTS,
  IMAGE_SHAPES,
  INTERACTIVE_IDS,
  OCCASIONS,
  ORNAMENTS,
  SCHEDULE_LAYOUTS,
  SECTION_KEYS,
} from "./types";

/**
 * Validation for everything that crosses a trust boundary: builder → API,
 * admin → API. Only fields named here are ever written to the database.
 */

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #B49A70");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2027-02-13");
const optionalIsoDate = z.union([isoDate, z.literal("")]);
const time = z.union([z.string().regex(/^\d{2}:\d{2}$/), z.literal("")]);
const text = (max: number) => z.string().trim().max(max);

/** Images must come from our upload pipeline or our own static assets. */
export const imageUrl = z
  .string()
  .trim()
  .max(600)
  .refine(
    (v) => v === "" || v.startsWith("/image/") || v.startsWith("/template_thumbnail/") || /^https:\/\/res\.cloudinary\.com\//.test(v),
    "Images must be uploaded through Invitelyy"
  );

const httpsUrl = z.union([z.string().trim().max(600).url().refine((v) => v.startsWith("https://"), "Use an https:// link"), z.literal("")]);

export const pointSchema = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });

export const eventSchema = z.object({
  id: text(40).min(1),
  // Drafts may hold an event that is still being named; publishing checks names.
  name: text(80),
  date: optionalIsoDate,
  startTime: time,
  endTime: time.optional(),
  venueName: text(120),
  venueAddress: text(300),
  mapUrl: httpsUrl.optional(),
  pin: pointSchema.optional(),
  description: text(600).optional(),
  photo: imageUrl.optional(),
});

export const designSchema = z
  .object({
    headingFont: z.enum(FONT_KEYS).optional(),
    bodyFont: z.enum(FONT_KEYS).optional(),
    palette: z.string().max(24).optional(),
    accent: hex.optional(),
    background: hex.optional(),
    ornament: z.enum(ORNAMENTS).optional(),
    border: z.enum(BORDERS).optional(),
    imageShape: z.enum(IMAGE_SHAPES).optional(),
    imageFocus: z.string().regex(/^\d{1,3}% \d{1,3}%$/).optional(),
    density: z.enum(["airy", "balanced", "compact"]).optional(),
  })
  .strict();

export const contentSchema = z.object({
  occasion: z.enum(OCCASIONS),
  templateId: text(60).min(1),
  partnerOne: text(60),
  partnerTwo: text(60),
  partnerOneLocal: text(60).optional(),
  partnerTwoLocal: text(60).optional(),
  weddingDate: optionalIsoDate,
  couplePhoto: imageUrl.optional(),
  monogram: text(6).optional(),
  partnerOneFamily: text(160).optional(),
  partnerTwoFamily: text(160).optional(),
  invitationMessage: text(400).optional(),
  story: text(1500).optional(),
  personalMessage: text(800).optional(),
  hashtag: text(40).optional(),
  events: z.array(eventSchema).max(12),
  gallery: z.array(imageUrl).max(24),
  // Mongoose drops empty objects when it creates a document, so no design comes back as nothing at all.
  design: designSchema.default({}),
  showRsvp: z.boolean(),
  showCountdown: z.boolean(),
  showMap: z.boolean(),
  showGallery: z.boolean(),
});

export type ContentInput = z.infer<typeof contentSchema>;

export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])$/;
export const RESERVED_SLUGS = new Set(["admin", "api", "dashboard", "create", "login", "register", "templates", "demo", "new", "preview", "invite", "www"]);

export const publishSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(SLUG_RE, "Use 3–60 lowercase letters, numbers and hyphens")
    .refine((s) => !RESERVED_SLUGS.has(s), "That link is reserved — try another"),
  visibility: z.enum(["public", "unlisted"]),
});

export const rsvpSchema = z.object({
  attending: z.enum(["yes", "no"]),
  guestName: text(80).min(1, "Please tell us your name"),
  guestCount: z.coerce.number().int().min(1).max(20),
  contact: text(120).optional(),
  dietary: text(200).optional(),
  message: text(600).optional(),
  /** Honeypot: real guests never fill this in. */
  website: z.string().max(0).optional(),
});

export const templateConfigSchema = z.object({
  id: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{3,60}$/, "Use lowercase letters, numbers and hyphens"),
  name: text(80).min(2),
  categories: z.array(text(40)).min(1).max(6),
  descriptor: text(120),
  description: text(600),
  occasions: z.array(z.enum(OCCASIONS)).min(1),
  fonts: z.object({ heading: z.enum(FONT_KEYS), body: z.enum(FONT_KEYS), script: z.enum(FONT_KEYS) }),
  colors: z.object({ background: hex, surface: hex, ink: hex, muted: hex, accent: hex, accent2: hex }),
  layout: z.object({
    hero: z.enum(HERO_LAYOUTS),
    schedule: z.enum(SCHEDULE_LAYOUTS),
    gallery: z.enum(GALLERY_LAYOUTS),
    imageShape: z.enum(IMAGE_SHAPES),
    headingCase: z.enum(["upper", "title"]),
    align: z.enum(["center", "left"]),
  }),
  ornament: z.enum(ORNAMENTS),
  border: z.enum(BORDERS),
  texture: z.enum(["paper", "linen", "none"]),
  sections: z.array(z.enum(SECTION_KEYS)).min(1),
  previewImage: imageUrl.optional(),
  interactive: z.enum(INTERACTIVE_IDS).optional(),
  isNew: z.boolean().optional(),
  active: z.boolean().optional(),
});

export type TemplateConfigInput = z.infer<typeof templateConfigSchema>;

/** First human-readable message from a Zod error. */
export function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Invalid input";
  const path = issue.path.join(".");
  return path ? `${path}: ${issue.message}` : issue.message;
}
