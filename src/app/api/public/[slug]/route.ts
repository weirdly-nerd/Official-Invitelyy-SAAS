import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  await connectDB();
  const { slug } = await params;
  const invitation = await Invitation.findOne({ slug: slug.toLowerCase(), status: "live" }).lean();
  if (!invitation) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  await Invitation.updateOne({ _id: invitation._id }, { $inc: { visitCount: 1 } });

  return NextResponse.json({ invitation });
}
