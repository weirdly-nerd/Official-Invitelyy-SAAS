import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { jsonError, readJson, requireAdmin, serverError } from "@/lib/api";
import { isObjectId } from "@/lib/invite/server";
import { ReportModel } from "@/lib/models/Platform";

const schema = z.object({ status: z.enum(["open", "resolved", "dismissed"]) });

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  const body = await readJson(req, schema);
  if (body.error) return body.error;
  try {
    await connectDB();
    const r = await ReportModel.findByIdAndUpdate(id, { $set: { status: body.data.status } }).select("_id").lean();
    if (!r) return jsonError("Not found", 404);
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return serverError("admin:reports:patch", err);
  }
}
