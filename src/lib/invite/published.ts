import { cache } from "react";
import { connectDB, isDbConfigured } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import { LEGACY_TEMPLATE_IDS } from "./catalog";
import { contentFromInvitation, getTemplate } from "./repository";
import type { InvitationContent, TemplateConfig } from "./types";

export type PublishedInvitation =
  | { kind: "v2"; id: string; slug: string; visibility: "public" | "unlisted"; content: InvitationContent; template: TemplateConfig; updatedAt: Date }
  | { kind: "legacy"; id: string; slug: string; names: string };

const SLUG = /^[a-z0-9-]{3,60}$/;

/** Loads a live invitation by slug (deduplicated per request). */
export const loadPublished = cache(async (rawSlug: string): Promise<PublishedInvitation | null> => {
  const slug = rawSlug.toLowerCase();
  if (!SLUG.test(slug) || !isDbConfigured()) return null;
  try {
    await connectDB();
    const doc = await Invitation.findOne({ slug, status: "live" }).lean();
    if (!doc) return null;
    if (doc.expiresAt && new Date(doc.expiresAt).getTime() < Date.now()) return null;

    const raw = doc as unknown as Record<string, unknown>;
    if (doc.engine !== "v2" && LEGACY_TEMPLATE_IDS.includes(doc.templateId)) {
      return { kind: "legacy", id: String(doc._id), slug, names: `${doc.brideFirstName} & ${doc.groomFirstName}` };
    }
    const content = contentFromInvitation(raw);
    const template = (await getTemplate(content.templateId)) ?? (await getTemplate("the-ivory-affair"));
    if (!template) return null;
    return {
      kind: "v2",
      id: String(doc._id),
      slug,
      visibility: doc.visibility === "public" ? "public" : "unlisted",
      content,
      template,
      updatedAt: doc.updatedAt,
    };
  } catch (err: unknown) {
    console.error("[published]", err instanceof Error ? err.message : err);
    return null;
  }
});

/** Counts a guest visit. Fire-and-forget: never delays the page. */
export async function recordVisit(id: string): Promise<void> {
  try {
    await Invitation.updateOne({ _id: id }, { $inc: { visitCount: 1 } });
    const { bumpStat } = await import("./server");
    await bumpStat("views");
  } catch (err: unknown) {
    console.error("[visit]", err instanceof Error ? err.message : err);
  }
}
