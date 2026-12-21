import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import { jsonError, readJson, requireUser, serverError } from "@/lib/api";
import { getSettings } from "@/lib/invite/repository";
import { publishSchema } from "@/lib/invite/schema";
import { bumpStat, isObjectId } from "@/lib/invite/server";
import { inviteUrl } from "@/lib/site";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, { params }: Ctx) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  const body = await readJson(req, publishSchema);
  if (body.error) return body.error;
  const { slug, visibility } = body.data;

  try {
    await connectDB();
    const invitation = await Invitation.findOne({ _id: id, userId: guard.user._id });
    if (!invitation) return jsonError("Not found", 404);

    const content = invitation.content as { partnerOne?: string; partnerTwo?: string } | undefined;
    if (!content?.partnerOne?.trim() || !content?.partnerTwo?.trim()) {
      return jsonError("Add both names before publishing.", 422);
    }

    const taken = await Invitation.exists({ slug, _id: { $ne: invitation._id } });
    if (taken) return jsonError("That link is already taken — try another.", 409);

    const settings = await getSettings();
    if (settings.requirePaymentToPublish && !invitation.paymentId) {
      return NextResponse.json(
        { error: "Complete payment to publish.", paymentRequired: true, priceInr: settings.priceInr },
        { status: 402 }
      );
    }

    const wasLive = invitation.status === "live";
    invitation.slug = slug;
    invitation.visibility = visibility;
    invitation.status = "live";
    invitation.publishedAt = invitation.publishedAt ?? new Date();
    await invitation.save();
    if (!wasLive) await bumpStat("published");

    return NextResponse.json({ slug, url: inviteUrl(slug), status: "live" });
  } catch (err: unknown) {
    return serverError("invitations:publish", err);
  }
}

/** Unpublish: guests see "not available", the link is kept for re-publishing. */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  try {
    await connectDB();
    const updated = await Invitation.findOneAndUpdate({ _id: id, userId: guard.user._id }, { $set: { status: "draft" } }, { new: true })
      .select("_id status")
      .lean();
    if (!updated) return jsonError("Not found", 404);
    return NextResponse.json({ status: "draft" });
  } catch (err: unknown) {
    return serverError("invitations:unpublish", err);
  }
}
