import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import Rsvp from "@/lib/models/Rsvp";
import User from "@/lib/models/User";
import { sendRsvpNotification } from "@/lib/email";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const { slug } = await params;
    const body = await req.json();

    const invitation = await Invitation.findOne({
      slug: slug.toLowerCase(),
      status: "live",
    });
    if (!invitation) {
      return NextResponse.json(
        { error: "Invitation not found or not live" },
        { status: 404 }
      );
    }

    const guestName = String(body.name || body.guestName || "").trim();
    if (!guestName) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const attending =
      body.attending === "accept" || body.attending === "yes" ? "yes" : "no";

    const rsvp = await Rsvp.create({
      invitationId: invitation._id,
      guestName,
      phone: String(body.phone || "").trim(),
      email: String(body.email || "").trim(),
      attending,
      guestCount: Math.max(1, Math.min(20, Number(body.guests || body.guestCount) || 1)),
      message: String(body.blessings || body.message || "").trim(),
    });

    const owner = (await User.findById(invitation.userId)
      .select("email name")
      .lean()) as { email: string; name: string } | null;
    if (owner?.email) {
      sendRsvpNotification(
        owner.email,
        owner.name,
        guestName,
        attending,
        invitation.slug
      );
    }

    return NextResponse.json({ rsvp }, { status: 201 });
  } catch (err: unknown) {
    console.error("Public RSVP error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
