import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "Slug required" }, { status: 400 });

  await connectDB();
  const existing = await Invitation.findOne({ slug: slug.toLowerCase() });
  return NextResponse.json({ available: !existing });
}
