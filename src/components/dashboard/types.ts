import type { Occasion } from "@/lib/invite/types";

export interface InvitationSummary {
  _id: string;
  slug: string;
  status: "draft" | "live" | "expired" | string;
  visibility: "public" | "unlisted";
  engine: "v2" | "legacy";
  templateId: string;
  occasion: Occasion;
  partnerOne: string;
  partnerTwo: string;
  weddingDate: string;
  couplePhoto: string;
  views: number;
  updatedAt: string;
  rsvp: { replies: number; attending: number; guests: number };
}

export interface RsvpRow {
  _id: string;
  guestName: string;
  attending: "yes" | "no";
  guestCount: number;
  phone?: string;
  email?: string;
  dietary?: string;
  message?: string;
  createdAt: string;
}

/** Parses an API error body into a readable message. */
export async function errorFrom(res: Response, fallback: string): Promise<string> {
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  return data.error || fallback;
}
