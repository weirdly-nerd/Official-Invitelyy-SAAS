import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { readJson, requireAdmin, serverError } from "@/lib/api";
import { getSettings } from "@/lib/invite/repository";
import { SettingsModel } from "@/lib/models/Platform";

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const s = await getSettings();
  return NextResponse.json({
    settings: { requirePaymentToPublish: s.requirePaymentToPublish, priceInr: s.priceInr, supportEmail: s.supportEmail, showPlaceholderTestimonials: s.showPlaceholderTestimonials },
  });
}

const schema = z
  .object({
    requirePaymentToPublish: z.boolean(),
    priceInr: z.number().int().min(1).max(100000),
    supportEmail: z.string().trim().email(),
    showPlaceholderTestimonials: z.boolean(),
  })
  .partial()
  .strict();

export async function PUT(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const body = await readJson(req, schema);
  if (body.error) return body.error;
  try {
    await connectDB();
    await SettingsModel.updateOne({ key: "global" }, { $set: body.data }, { upsert: true });
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return serverError("admin:settings", err);
  }
}
