import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import Wish from "@/lib/models/Wish";
import { jsonError, limitOrNull, readJson, requireUser, serverError } from "@/lib/api";
import { clientIp } from "@/lib/rate-limit";
import { isObjectId } from "@/lib/invite/server";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  try {
    if (req.nextUrl.searchParams.get("owner") === "true") {
      const guard = await requireUser();
      if (guard.error) return guard.error;
      await connectDB();
      // Only the invitation's owner may read unapproved wishes.
      const owns = await Invitation.exists({ _id: id, userId: guard.user._id });
      if (!owns) return jsonError("Not found", 404);
      const wishes = await Wish.find({ invitationId: id }).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ wishes });
    }
    await connectDB();
    const live = await Invitation.exists({ _id: id, status: "live" });
    if (!live) return jsonError("Not found", 404);
    const wishes = await Wish.find({ invitationId: id, approved: true }).select("name message createdAt").sort({ createdAt: -1 }).limit(200).lean();
    return NextResponse.json({ wishes });
  } catch (err: unknown) {
    return serverError("wishes:list", err);
  }
}

const wishSchema = z.object({
  name: z.string().trim().min(1, "Please add your name").max(80),
  message: z.string().trim().min(1, "Please write a message").max(600),
});

export async function POST(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  const limited = limitOrNull(`wish:${clientIp(req)}`, 10, 10 * 60 * 1000);
  if (limited) return limited;
  const parsed = await readJson(req, wishSchema);
  if (parsed.error) return parsed.error;
  try {
    await connectDB();
    const live = await Invitation.exists({ _id: id, status: "live" });
    if (!live) return jsonError("Invitation not found or not live", 404);
    const wish = await Wish.create({ invitationId: id, name: parsed.data.name, message: parsed.data.message });
    return NextResponse.json({ wish: { _id: wish._id, name: wish.name, message: wish.message } }, { status: 201 });
  } catch (err: unknown) {
    return serverError("wishes:create", err);
  }
}
