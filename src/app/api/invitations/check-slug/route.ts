import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import { limitOrNull, requireUser, serverError } from "@/lib/api";
import { publishSchema } from "@/lib/invite/schema";
import { isObjectId } from "@/lib/invite/server";

export async function GET(req: NextRequest) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const limited = limitOrNull(`slug:${guard.user._id}`, 60, 60 * 1000);
  if (limited) return limited;

  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  const exclude = req.nextUrl.searchParams.get("exclude") ?? "";
  const parsed = publishSchema.shape.slug.safeParse(slug);
  if (!parsed.success) return NextResponse.json({ available: false, reason: parsed.error.issues[0]?.message });

  try {
    await connectDB();
    const query = isObjectId(exclude) ? { slug: parsed.data, _id: { $ne: exclude } } : { slug: parsed.data };
    const taken = await Invitation.exists(query);
    return NextResponse.json({ available: !taken, slug: parsed.data, reason: taken ? "That link is already taken." : undefined });
  } catch (err: unknown) {
    return serverError("check-slug", err);
  }
}
