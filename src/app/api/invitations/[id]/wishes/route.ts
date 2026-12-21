import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import Invitation from "@/lib/models/Invitation";
import Wish from "@/lib/models/Wish";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const isOwner = req.nextUrl.searchParams.get("owner") === "true";

  if (isOwner) {
    const user = await getAuthUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const wishes = await Wish.find({ invitationId: id }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ wishes });
  }

  const wishes = await Wish.find({ invitationId: id, approved: true })
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ wishes });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await req.json();
    await connectDB();
    const { id } = await params;

    const invitation = await Invitation.findById(id);
    if (!invitation || invitation.status !== "live") {
      return NextResponse.json({ error: "Invitation not found or not live" }, { status: 404 });
    }

    const wish = await Wish.create({
      invitationId: id,
      name: body.name,
      message: body.message,
    });

    return NextResponse.json({ wish }, { status: 201 });
  } catch (err: unknown) {
    console.error("Wish error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
