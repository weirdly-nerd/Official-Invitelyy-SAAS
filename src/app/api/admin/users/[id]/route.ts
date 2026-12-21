import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { jsonError, readJson, requireAdmin, serverError } from "@/lib/api";
import { isObjectId } from "@/lib/invite/server";
import User from "@/lib/models/User";

const patchSchema = z.object({ role: z.enum(["user", "admin"]).optional(), suspended: z.boolean().optional() }).strict();

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  const body = await readJson(req, patchSchema);
  if (body.error) return body.error;
  if (String(guard.user._id) === id) return jsonError("You can't change your own role or suspend yourself.", 422);
  try {
    await connectDB();
    const user = await User.findByIdAndUpdate(id, { $set: body.data }, { new: true }).select("name email role suspended").lean();
    if (!user) return jsonError("Not found", 404);
    return NextResponse.json({ user: { _id: String(user._id), role: user.role, suspended: Boolean(user.suspended) } });
  } catch (err: unknown) {
    return serverError("admin:users:patch", err);
  }
}
