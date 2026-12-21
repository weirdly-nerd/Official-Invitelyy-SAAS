import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import { ReportModel } from "@/lib/models/Platform";
import { jsonError, limitOrNull, readJson, serverError } from "@/lib/api";
import { clientIp } from "@/lib/rate-limit";

const reportSchema = z.object({
  reason: z.enum(["inappropriate", "spam", "impersonation", "other"]),
  details: z.string().trim().max(1000).optional(),
});

/** Lets a guest flag a published invitation for review by the admin team. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const limited = limitOrNull(`report:${clientIp(req)}`, 5, 60 * 60 * 1000);
  if (limited) return limited;
  const { slug } = await params;
  const body = await readJson(req, reportSchema);
  if (body.error) return body.error;
  try {
    await connectDB();
    const invitation = await Invitation.findOne({ slug: slug.toLowerCase(), status: "live" }).select("_id slug").lean();
    if (!invitation) return jsonError("Invitation not found.", 404);
    await ReportModel.create({ invitationId: invitation._id, slug: invitation.slug, ...body.data });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: unknown) {
    return serverError("report", err);
  }
}
