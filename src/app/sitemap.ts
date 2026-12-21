import type { MetadataRoute } from "next";
import { connectDB, isDbConfigured } from "@/lib/db";
import { getAllTemplates } from "@/lib/invite/repository";
import Invitation from "@/lib/models/Invitation";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;

const STATIC_PAGES = ["", "/templates", "/faq", "/pricing", "/contact", "/privacy-policy", "/refund-policy", "/terms"];
const MAX_INVITES = 5000;

/** Only public, live invitations are listed; unlisted ones stay out of search. */
async function publicInvitations(): Promise<{ slug: string; updatedAt?: Date }[]> {
  if (!isDbConfigured()) return [];
  try {
    await connectDB();
    return await Invitation.find({ status: "live", visibility: "public" }).select("slug updatedAt").sort({ updatedAt: -1 }).limit(MAX_INVITES).lean();
  } catch (err: unknown) {
    console.warn("[sitemap] invitations skipped:", err instanceof Error ? err.message : err);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [templates, invites] = await Promise.all([getAllTemplates(), publicInvitations()]);
  return [
    ...STATIC_PAGES.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...templates.map((t) => ({ url: `${base}/templates/${t.id}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...invites.map((i) => ({ url: `${base}/invite/${i.slug}`, lastModified: i.updatedAt, changeFrequency: "weekly" as const, priority: 0.3 })),
  ];
}
