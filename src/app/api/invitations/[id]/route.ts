import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import Invitation from "@/lib/models/Invitation";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const { id } = await params;
  const invitation = await Invitation.findOne({ _id: id, userId: user._id }).lean();
  if (!invitation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ invitation });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    await connectDB();
    const { id } = await params;

    const invitation = await Invitation.findOneAndUpdate(
      { _id: id, userId: user._id },
      { $set: body },
      { new: true }
    ).lean();

    if (!invitation) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ invitation });
  } catch (err: unknown) {
    console.error("Update invitation error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const { id } = await params;
  const invitation = await Invitation.findOneAndDelete({ _id: id, userId: user._id });
  if (!invitation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}
