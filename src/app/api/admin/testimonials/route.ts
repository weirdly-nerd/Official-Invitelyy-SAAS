import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { readJson, requireAdmin, serverError } from "@/lib/api";
import { testimonialSchema } from "@/lib/admin-schemas";
import { TestimonialModel } from "@/lib/models/Platform";

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  try {
    await connectDB();
    const rows = await TestimonialModel.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ testimonials: rows.map((r) => ({ _id: String(r._id), name: r.name, detail: r.detail, quote: r.quote, published: r.published })) });
  } catch (err: unknown) {
    return serverError("admin:testimonials", err);
  }
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const body = await readJson(req, testimonialSchema);
  if (body.error) return body.error;
  try {
    await connectDB();
    const t = await TestimonialModel.create(body.data);
    return NextResponse.json({ _id: String(t._id) }, { status: 201 });
  } catch (err: unknown) {
    return serverError("admin:testimonials:create", err);
  }
}
