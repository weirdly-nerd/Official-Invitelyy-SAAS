import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { readJson, requireAdmin, serverError } from "@/lib/api";
import { getCategories } from "@/lib/invite/repository";
import { CategoryModel } from "@/lib/models/Platform";

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  return NextResponse.json({ categories: await getCategories() });
}

const putSchema = z.object({
  categories: z
    .array(
      z.object({
        slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,40}$/, "Slugs use lowercase letters, numbers and hyphens"),
        name: z.string().trim().min(2).max(40),
      })
    )
    .min(1)
    .max(40),
});

/** Replaces the whole list, in order. */
export async function PUT(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const body = await readJson(req, putSchema);
  if (body.error) return body.error;
  const slugs = body.data.categories.map((c) => c.slug);
  if (new Set(slugs).size !== slugs.length) return NextResponse.json({ error: "Each category needs a unique slug." }, { status: 422 });
  try {
    await connectDB();
    await CategoryModel.deleteMany({ slug: { $nin: slugs } });
    await CategoryModel.bulkWrite(
      body.data.categories.map((c, order) => ({
        updateOne: { filter: { slug: c.slug }, update: { $set: { name: c.name, order } }, upsert: true },
      }))
    );
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return serverError("admin:categories", err);
  }
}
