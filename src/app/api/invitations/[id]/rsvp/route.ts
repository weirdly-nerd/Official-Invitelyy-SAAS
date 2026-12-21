import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import Invitation from "@/lib/models/Invitation";
import Rsvp from "@/lib/models/Rsvp";
import User from "@/lib/models/User";
import { sendRsvpNotification } from "@/lib/email";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const { id } = await params;
  const invitation = await Invitation.findOne({ _id: id, userId: user._id });
  if (!invitation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const rsvps = await Rsvp.find({ invitationId: id }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ rsvps });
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

    const rsvp = await Rsvp.create({
      invitationId: id,
      guestName: body.guestName,
      phone: body.phone,
      email: body.email,
      attending: body.attending,
      guestCount: body.guestCount || 1,
      message: body.message,
    });

    const owner = await User.findById(invitation.userId).select("email name").lean() as { email: string; name: string } | null;
    if (owner?.email) {
      sendRsvpNotification(owner.email, owner.name, body.guestName, body.attending, invitation.slug);
    }

    return NextResponse.json({ rsvp }, { status: 201 });
  } catch (err: unknown) {
    console.error("RSVP error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
