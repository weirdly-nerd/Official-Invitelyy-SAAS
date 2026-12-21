import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { jsonError, readJson, requireAdmin, serverError } from "@/lib/api";
import { isObjectId } from "@/lib/invite/server";
import Invitation from "@/lib/models/Invitation";
import { ReportModel } from "@/lib/models/Platform";
import Rsvp from "@/lib/models/Rsvp";
import Wish from "@/lib/models/Wish";

type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({ action: z.enum(["unpublish"]) });

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  const body = await readJson(req, patchSchema);
  if (body.error) return body.error;
  try {
    await connectDB();
    const inv = await Invitation.findByIdAndUpdate(id, { $set: { status: "draft" } }, { new: true }).select("_id").lean();
    if (!inv) return jsonError("Not found", 404);
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return serverError("admin:invitations:patch", err);
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  try {
    await connectDB();
    const deleted = await Invitation.findByIdAndDelete(id).select("_id").lean();
    if (!deleted) return jsonError("Not found", 404);
    await Promise.all([Rsvp.deleteMany({ invitationId: id }), Wish.deleteMany({ invitationId: id }), ReportModel.updateMany({ invitationId: id, status: "open" }, { $set: { status: "resolved" } })]);
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return serverError("admin:invitations:delete", err);
  }
}
