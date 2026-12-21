import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import Invitation from "@/lib/models/Invitation";

export async function GET() {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const invitations = await Invitation.find({ userId: user._id }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ invitations });
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    await connectDB();

    const existing = await Invitation.findOne({ slug: body.slug?.toLowerCase() });
    if (existing) {
      return NextResponse.json({ error: "This link is already taken" }, { status: 409 });
    }

    const invitation = await Invitation.create({
      ...body,
      userId: user._id,
      slug: body.slug?.toLowerCase(),
    });

    return NextResponse.json({ invitation }, { status: 201 });
  } catch (err: unknown) {
    console.error("Create invitation error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
