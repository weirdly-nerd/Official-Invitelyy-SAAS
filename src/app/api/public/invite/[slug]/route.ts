import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import Wish from "@/lib/models/Wish";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  await connectDB();
  const { slug } = await params;

  const invitation = await Invitation.findOne({
    slug: slug.toLowerCase(),
    status: "live",
  }).lean();

  if (!invitation) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  const inv = invitation as Record<string, unknown>;
  const groomFirst = (inv.groomFirstName as string) || "Groom";
  const brideFirst = (inv.brideFirstName as string) || "Bride";

  const wishes = await Wish.find({
    invitationId: inv._id,
    approved: true,
  })
    .sort({ createdAt: -1 })
    .lean();

  const data = {
    invite: {
      _id: (inv._id as { toString(): string }).toString(),
      slug: inv.slug,
      templateId: inv.templateId,
      brideFirst: inv.brideFirstName,
      brideLast: inv.brideLastName,
      groomFirst: inv.groomFirstName,
      groomLast: inv.groomLastName,
      brideFirstName: inv.brideFirstName,
      brideLastName: inv.brideLastName,
      groomFirstName: inv.groomFirstName,
      groomLastName: inv.groomLastName,
      weddingDate: inv.weddingDate,
      story: inv.story || [],
      events: ((inv.events || []) as Array<Record<string, unknown>>).map((e) => ({
        name: e.name,
        date: e.date,
        time: e.time,
        venue: e.venue,
        venueAddress: e.venueAddress,
        mapUrl: e.mapUrl,
      })),
      photos: inv.photos || [],
      gallery: ((inv.photos || []) as string[]).map((url, i) => ({
        src: url,
        title: `Photo ${i + 1}`,
      })),
      showRsvp: inv.showRsvp,
      showWishesWall: inv.showWishesWall,
      showScratchReveal: inv.showScratchReveal,
      showCountdown: inv.showCountdown,
      showMap: inv.showMap,
      customMessage: inv.customMessage,
      familyDetails: inv.familyDetails || {},
    },
    settings: {
      defaultPalette: "royal-crimson",
      hashtag: `#${groomFirst}Weds${brideFirst}`,
      coupleQuote:
        (inv.customMessage as string) || "Two souls, one royal journey.",
    },
    wishes: wishes.map((w) => {
      const wish = w as Record<string, unknown>;
      return {
        id: (wish._id as { toString(): string }).toString(),
        name: wish.name,
        message: wish.message,
        relation: (wish as Record<string, unknown>).relation || "Well-Wisher",
        blessings: 0,
      };
    }),
  };

  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30" },
  });
}
