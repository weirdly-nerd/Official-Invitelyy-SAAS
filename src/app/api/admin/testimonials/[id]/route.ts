import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { jsonError, readJson, requireAdmin, serverError } from "@/lib/api";
import { isObjectId } from "@/lib/invite/server";
import { TestimonialModel } from "@/lib/models/Platform";
import { testimonialSchema } from "@/lib/admin-schemas";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  const body = await readJson(req, testimonialSchema.partial());
  if (body.error) return body.error;
  try {
    await connectDB();
    const t = await TestimonialModel.findByIdAndUpdate(id, { $set: body.data }).select("_id").lean();
    if (!t) return jsonError("Not found", 404);
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return serverError("admin:testimonials:patch", err);
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  try {
    await connectDB();
    await TestimonialModel.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return serverError("admin:testimonials:delete", err);
  }
}
