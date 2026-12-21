import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import Rsvp from "@/lib/models/Rsvp";
import User from "@/lib/models/User";
import { sendRsvpNotification } from "@/lib/email";
import { jsonError, limitOrNull, readJson, serverError } from "@/lib/api";
import { clientIp } from "@/lib/rate-limit";
import { rsvpSchema } from "@/lib/invite/schema";
import { bumpStat } from "@/lib/invite/server";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ip = clientIp(req);
  const limited = limitOrNull(`rsvp:${ip}`, 8, 10 * 60 * 1000) ?? limitOrNull(`rsvp-slug:${slug}`, 300, 60 * 60 * 1000);
  if (limited) return limited;

  const body = await readJson(req, rsvpSchema);
  if (body.error) return body.error;
  const data = body.data;
  // Honeypot filled in: pretend success so bots learn nothing.
  if (data.website) return NextResponse.json({ ok: true }, { status: 201 });

  try {
    await connectDB();
    const invitation = await Invitation.findOne({ slug: slug.toLowerCase(), status: "live" }).select("_id userId slug showRsvp content").lean();
    if (!invitation) return jsonError("This invitation isn't accepting replies.", 404);
    const showRsvp = (invitation.content as { showRsvp?: boolean } | undefined)?.showRsvp ?? invitation.showRsvp;
    if (showRsvp === false) return jsonError("The couple isn't collecting replies online.", 403);

    const contact = data.contact?.trim() ?? "";
    await Rsvp.create({
      invitationId: invitation._id,
      guestName: data.guestName,
      attending: data.attending,
      guestCount: data.attending === "yes" ? data.guestCount : 1,
      email: EMAIL.test(contact) ? contact : "",
      phone: EMAIL.test(contact) ? "" : contact,
      dietary: data.dietary ?? "",
      message: data.message ?? "",
    });
    await bumpStat("rsvps");

    const owner = (await User.findById(invitation.userId).select("email name").lean()) as { email: string; name: string } | null;
    if (owner?.email) {
      Promise.resolve(sendRsvpNotification(owner.email, owner.name, data.guestName, data.attending, invitation.slug)).catch((err: unknown) =>
        console.error("[rsvp:email]", err)
      );
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: unknown) {
    return serverError("rsvp:create", err);
  }
}
