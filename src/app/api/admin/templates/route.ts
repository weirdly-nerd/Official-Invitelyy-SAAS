import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { jsonError, readJson, requireAdmin, serverError } from "@/lib/api";
import { BUILTIN_TEMPLATES, LEGACY_TEMPLATE_IDS } from "@/lib/invite/catalog";
import { getAllTemplates } from "@/lib/invite/repository";
import { templateConfigSchema } from "@/lib/invite/schema";
import { TemplateModel } from "@/lib/models/Platform";

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const templates = await getAllTemplates(true);
  return NextResponse.json({
    templates: templates.map((t) => ({ ...t, builtin: BUILTIN_TEMPLATES.some((b) => b.id === t.id) })),
  });
}

const createSchema = z.object({ config: templateConfigSchema });

/** Creates a new template from a validated config — no code change needed. */
export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const body = await readJson(req, createSchema);
  if (body.error) return body.error;
  const { config } = body.data;
  if (LEGACY_TEMPLATE_IDS.includes(config.id)) return jsonError("That id is reserved.", 422);
  try {
    await connectDB();
    const exists = BUILTIN_TEMPLATES.some((b) => b.id === config.id) || (await TemplateModel.exists({ templateId: config.id }));
    if (exists) return jsonError("A template with that id already exists — edit it instead.", 409);
    const { id, active, ...rest } = config;
    await TemplateModel.create({ templateId: id, config: rest, active: active ?? true, createdBy: String(guard.user._id) });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err: unknown) {
    return serverError("admin:templates:create", err);
  }
}
