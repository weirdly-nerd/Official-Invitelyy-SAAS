import { contentFromInvitation } from "@/lib/invite/repository";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import Rsvp from "@/lib/models/Rsvp";
import { limitOrNull, readJson, requireUser, serverError } from "@/lib/api";
import { contentSchema } from "@/lib/invite/schema";
import { draftSlug, legacyFieldsFrom } from "@/lib/invite/server";
import { getTemplate } from "@/lib/invite/repository";

export async function GET() {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  try {
    await connectDB();
    const invitations = await Invitation.find({ userId: guard.user._id })
      .select("-familyDetails -musicUrl -galleryImages")
      .sort({ updatedAt: -1 })
      .lean();
    const ids = invitations.map((i) => i._id);
    const counts = await Rsvp.aggregate<{ _id: unknown; replies: number; attending: number; guests: number }>([
      { $match: { invitationId: { $in: ids } } },
      {
        $group: {
          _id: "$invitationId",
          replies: { $sum: 1 },
          attending: { $sum: { $cond: [{ $eq: ["$attending", "yes"] }, 1, 0] } },
          guests: { $sum: { $cond: [{ $eq: ["$attending", "yes"] }, "$guestCount", 0] } },
        },
      },
    ]);
    const byId = new Map(counts.map((c) => [String(c._id), c]));
    return NextResponse.json({
      invitations: invitations.map((i) => {
        const c = contentFromInvitation(i as unknown as Record<string, unknown>);
        const s = byId.get(String(i._id));
        return {
          _id: String(i._id),
          slug: i.slug,
          status: i.status,
          visibility: i.visibility ?? "unlisted",
          engine: i.engine ?? "legacy",
          templateId: c.templateId,
          occasion: c.occasion,
          partnerOne: c.partnerOne,
          partnerTwo: c.partnerTwo,
          weddingDate: c.weddingDate,
          couplePhoto: c.couplePhoto ?? "",
          views: i.visitCount ?? 0,
          updatedAt: i.updatedAt,
          rsvp: { replies: s?.replies ?? 0, attending: s?.attending ?? 0, guests: s?.guests ?? 0 },
        };
      }),
    });
  } catch (err: unknown) {
    return serverError("invitations:list", err);
  }
}

const createSchema = z.object({ content: contentSchema });

export async function POST(req: NextRequest) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const limited = limitOrNull(`create:${guard.user._id}`, 20, 60 * 60 * 1000);
  if (limited) return limited;

  const body = await readJson(req, createSchema);
  if (body.error) return body.error;
  const { content } = body.data;

  if (!(await getTemplate(content.templateId))) {
    return NextResponse.json({ error: "That design is no longer available." }, { status: 422 });
  }

  try {
    await connectDB();
    const invitation = await Invitation.create({
      userId: guard.user._id,
      slug: draftSlug(),
      status: "draft",
      engine: "v2",
      visibility: "unlisted",
      content,
      ...legacyFieldsFrom(content),
    });
    return NextResponse.json({ invitation: { _id: invitation._id, slug: invitation.slug, status: invitation.status } }, { status: 201 });
  } catch (err: unknown) {
    return serverError("invitations:create", err);
  }
}
