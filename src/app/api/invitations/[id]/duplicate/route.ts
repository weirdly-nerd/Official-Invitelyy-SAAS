import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import { jsonError, limitOrNull, requireUser, serverError } from "@/lib/api";
import { contentFromInvitation } from "@/lib/invite/repository";
import { contentSchema } from "@/lib/invite/schema";
import { draftSlug, isObjectId, legacyFieldsFrom } from "@/lib/invite/server";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const limited = limitOrNull(`create:${guard.user._id}`, 20, 60 * 60 * 1000);
  if (limited) return limited;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  try {
    await connectDB();
    const source = await Invitation.findOne({ _id: id, userId: guard.user._id }).lean();
    if (!source) return jsonError("Not found", 404);
    const parsed = contentSchema.safeParse(contentFromInvitation(source as unknown as Record<string, unknown>));
    if (!parsed.success) return jsonError("This invitation can't be duplicated.", 422);
    const copy = await Invitation.create({
      userId: guard.user._id,
      slug: draftSlug(),
      status: "draft",
      engine: "v2",
      visibility: "unlisted",
      content: parsed.data,
      ...legacyFieldsFrom(parsed.data),
    });
    return NextResponse.json({ invitation: { _id: copy._id } }, { status: 201 });
  } catch (err: unknown) {
    return serverError("invitations:duplicate", err);
  }
}
