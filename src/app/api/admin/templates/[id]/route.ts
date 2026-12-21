import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { jsonError, readJson, requireAdmin, serverError } from "@/lib/api";
import { BUILTIN_TEMPLATES } from "@/lib/invite/catalog";
import { getTemplate } from "@/lib/invite/repository";
import { templateConfigSchema } from "@/lib/invite/schema";
import Invitation from "@/lib/models/Invitation";
import { TemplateModel } from "@/lib/models/Platform";

type Ctx = { params: Promise<{ id: string }> };

const putSchema = z.object({ config: templateConfigSchema.omit({ id: true }).optional(), active: z.boolean().optional() });

/**
 * Saves an override. For a built-in template the DB copy takes precedence
 * over the code default; deleting the override restores the original.
 */
export async function PUT(req: NextRequest, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const { id } = await params;
  const current = await getTemplate(id);
  if (!current) return jsonError("Not found", 404);
  const body = await readJson(req, putSchema);
  if (body.error) return body.error;
  try {
    await connectDB();
    const { id: _ignored, source: _s, active: currentActive, ...base } = current;
    void _ignored;
    void _s;
    const config = body.data.config ?? base;
    const active = body.data.active ?? currentActive ?? true;
    await TemplateModel.updateOne({ templateId: id }, { $set: { config, active }, $setOnInsert: { createdBy: String(guard.user._id) } }, { upsert: true });
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return serverError("admin:templates:update", err);
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const { id } = await params;
  try {
    await connectDB();
    const builtin = BUILTIN_TEMPLATES.some((b) => b.id === id);
    if (!builtin) {
      const inUse = await Invitation.exists({ $or: [{ "content.templateId": id }, { templateId: id }] });
      if (inUse) return jsonError("Invitations use this design. Hide it instead of deleting it.", 409);
    }
    await TemplateModel.deleteOne({ templateId: id });
    return NextResponse.json({ ok: true, restored: builtin });
  } catch (err: unknown) {
    return serverError("admin:templates:delete", err);
  }
}
