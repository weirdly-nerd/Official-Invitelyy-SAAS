import crypto from "crypto";
import { DailyStatModel } from "@/lib/models/Platform";
import { mapSearchUrl } from "./resolve";
import type { ContentInput } from "./schema";

/** Drafts get a private placeholder slug until the couple chooses theirs. */
export function draftSlug(): string {
  return `draft-${crypto.randomBytes(6).toString("hex")}`;
}

export function isDraftSlug(slug: string): boolean {
  return slug.startsWith("draft-");
}

/**
 * Legacy columns are kept in sync so older screens, emails and the
 * subdomain proxy keep working for v2 invitations.
 */
export function legacyFieldsFrom(content: ContentInput) {
  return {
    templateId: content.templateId,
    brideFirstName: content.partnerOne,
    groomFirstName: content.partnerTwo,
    weddingDate: content.weddingDate,
    story: content.story,
    customMessage: content.invitationMessage,
    photos: [content.couplePhoto, ...content.gallery].filter((p): p is string => Boolean(p)),
    showRsvp: content.showRsvp,
    showCountdown: content.showCountdown,
    showMap: content.showMap,
    events: content.events.map((e) => ({
      name: e.name,
      date: e.date,
      time: e.startTime,
      venue: e.venueName,
      venueAddress: e.venueAddress,
      mapUrl: e.mapUrl || (e.pin ? mapSearchUrl(e) : undefined),
    })),
  };
}

/** Best-effort daily counter; analytics must never break the request. */
export async function bumpStat(metric: string, by = 1): Promise<void> {
  try {
    const day = new Date().toISOString().slice(0, 10);
    await DailyStatModel.updateOne({ day, metric }, { $inc: { count: by } }, { upsert: true });
  } catch (err: unknown) {
    console.error("[stats]", err instanceof Error ? err.message : err);
  }
}

export function isObjectId(id: string): boolean {
  return /^[a-f0-9]{24}$/i.test(id);
}
