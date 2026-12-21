import { connectDB, isDbConfigured } from "@/lib/db";
import { CategoryModel, SettingsModel, TemplateModel, TestimonialModel, type ISettings } from "@/lib/models/Platform";
import { BUILTIN_TEMPLATES, DEFAULT_CATEGORIES, type CategoryDef } from "./catalog";
import { contentSchema, templateConfigSchema } from "./schema";
import { SAMPLE_CONTENT } from "./sample";
import type { InvitationContent, TemplateConfig } from "./types";

/**
 * Template catalogue = built-in configs (shipped with the code) merged with
 * admin-managed configs from the database. An admin record with the same id
 * overrides a built-in; `active: false` hides it from couples.
 */

let lastWarned = 0;

async function safely<T>(fallback: T, run: () => Promise<T>): Promise<T> {
  if (!isDbConfigured()) return fallback;
  try {
    await connectDB();
    return await run();
  } catch (err: unknown) {
    if (Date.now() - lastWarned > 60_000) {
      lastWarned = Date.now();
      console.error("[repository] database unavailable, using built-in data:", err instanceof Error ? err.message : err);
    }
    return fallback;
  }
}

export async function getAllTemplates(includeInactive = false): Promise<TemplateConfig[]> {
  const custom = await safely<TemplateConfig[]>([], async () => {
    const rows = await TemplateModel.find({}).lean();
    return rows.flatMap((row) => {
      const parsed = templateConfigSchema.safeParse({ ...row.config, id: row.templateId, active: row.active });
      return parsed.success ? [{ ...parsed.data, source: "custom" as const }] : [];
    });
  });
  const byId = new Map<string, TemplateConfig>();
  for (const t of BUILTIN_TEMPLATES) byId.set(t.id, { ...t, active: true });
  for (const t of custom) byId.set(t.id, { ...t, source: BUILTIN_TEMPLATES.some((b) => b.id === t.id) ? "builtin" : "custom" });
  const all = [...byId.values()];
  return includeInactive ? all : all.filter((t) => t.active !== false);
}

export async function getTemplate(id: string): Promise<TemplateConfig | undefined> {
  const all = await getAllTemplates(true);
  return all.find((t) => t.id === id);
}

export async function getCategories(): Promise<CategoryDef[]> {
  return safely(DEFAULT_CATEGORIES, async () => {
    const rows = await CategoryModel.find({}).sort({ order: 1, name: 1 }).lean();
    return rows.length ? rows.map((r) => ({ slug: r.slug, name: r.name })) : DEFAULT_CATEGORIES;
  });
}

export const DEFAULT_SETTINGS: Omit<ISettings, "key"> = {
  requirePaymentToPublish: true,
  priceInr: 2000,
  supportEmail: "info@invitelyy.com",
  showPlaceholderTestimonials: true,
};

export async function getSettings(): Promise<Omit<ISettings, "key">> {
  return safely(DEFAULT_SETTINGS, async () => {
    const row = await SettingsModel.findOne({ key: "global" }).lean();
    return row ? { ...DEFAULT_SETTINGS, ...row } : DEFAULT_SETTINGS;
  });
}

/** Normalises a stored invitation (v2 content or legacy fields) into renderer content. */
export function contentFromInvitation(doc: Record<string, unknown>): InvitationContent {
  if (doc.engine === "v2" && doc.content) {
    const parsed = contentSchema.safeParse(doc.content);
    if (parsed.success) return parsed.data as InvitationContent;
  }
  const events = Array.isArray(doc.events) ? (doc.events as Record<string, string>[]) : [];
  const photos = Array.isArray(doc.photos) ? (doc.photos as string[]) : [];
  return {
    ...SAMPLE_CONTENT,
    templateId: String(doc.templateId || "the-ivory-affair"),
    partnerOne: String(doc.brideFirstName || ""),
    partnerTwo: String(doc.groomFirstName || ""),
    weddingDate: String(doc.weddingDate || ""),
    couplePhoto: photos[0],
    story: String(doc.story || ""),
    invitationMessage: String(doc.customMessage || SAMPLE_CONTENT.invitationMessage),
    personalMessage: "",
    partnerOneFamily: "",
    partnerTwoFamily: "",
    hashtag: "",
    monogram: "",
    gallery: photos.slice(1),
    events: events.map((e, i) => ({
      id: `e${i + 1}`,
      name: e.name || "Celebration",
      date: e.date || "",
      startTime: e.time || "",
      venueName: e.venue || "",
      venueAddress: e.venueAddress || "",
      mapUrl: e.mapUrl,
    })),
    design: {},
    showRsvp: doc.showRsvp !== false,
    showCountdown: doc.showCountdown !== false,
    showMap: doc.showMap !== false,
    showGallery: true,
  };
}

export interface PublicTestimonial {
  name: string;
  detail: string;
  quote: string;
}

/** Published reviews from the admin console, newest first. */
export async function getPublishedTestimonials(): Promise<PublicTestimonial[]> {
  return safely<PublicTestimonial[]>([], async () => {
    const rows = await TestimonialModel.find({ published: true }).sort({ createdAt: -1 }).limit(3).lean();
    return rows.map((r) => ({ name: r.name, detail: r.detail, quote: r.quote }));
  });
}
