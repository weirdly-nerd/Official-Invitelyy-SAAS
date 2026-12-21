import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import Rsvp from "@/lib/models/Rsvp";
import Wish from "@/lib/models/Wish";
import { jsonError, readJson, requireUser, serverError } from "@/lib/api";
import { contentSchema } from "@/lib/invite/schema";
import { isObjectId, legacyFieldsFrom } from "@/lib/invite/server";
import { contentFromInvitation, getTemplate } from "@/lib/invite/repository";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  try {
    await connectDB();
    const invitation = await Invitation.findOne({ _id: id, userId: guard.user._id }).lean();
    if (!invitation) return jsonError("Not found", 404);
    return NextResponse.json({
      invitation: {
        _id: invitation._id,
        slug: invitation.slug,
        status: invitation.status,
        visibility: invitation.visibility ?? "unlisted",
        engine: invitation.engine ?? "legacy",
        paymentId: invitation.paymentId ? "paid" : undefined,
        publishedAt: invitation.publishedAt,
        visitCount: invitation.visitCount,
        content: contentFromInvitation(invitation as unknown as Record<string, unknown>),
      },
    });
  } catch (err: unknown) {
    return serverError("invitations:get", err);
  }
}

const updateSchema = z.object({ content: contentSchema });

export async function PUT(req: NextRequest, { params }: Ctx) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);

  const body = await readJson(req, updateSchema);
  if (body.error) return body.error;
  const { content } = body.data;
  if (!(await getTemplate(content.templateId))) return jsonError("That design is no longer available.", 422);

  try {
    await connectDB();
    const invitation = await Invitation.findOneAndUpdate(
      { _id: id, userId: guard.user._id },
      { $set: { engine: "v2", content, ...legacyFieldsFrom(content) } },
      { new: true }
    )
      .select("_id slug status")
      .lean();
    if (!invitation) return jsonError("Not found", 404);
    return NextResponse.json({ invitation });
  } catch (err: unknown) {
    return serverError("invitations:update", err);
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  try {
    await connectDB();
    const invitation = await Invitation.findOneAndDelete({ _id: id, userId: guard.user._id });
    if (!invitation) return jsonError("Not found", 404);
    await Promise.all([Rsvp.deleteMany({ invitationId: id }), Wish.deleteMany({ invitationId: id })]);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return serverError("invitations:delete", err);
  }
}
