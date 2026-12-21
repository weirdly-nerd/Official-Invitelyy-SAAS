import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import Wish from "@/lib/models/Wish";
import { readFile } from "fs/promises";
import { join } from "path";

function escapeJsonForScript(json: string): string {
  return json
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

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
    return new NextResponse(
      `<!DOCTYPE html><html><head><title>Not Found</title></head><body style="display:grid;place-items:center;min-height:100vh;font-family:system-ui"><div style="text-align:center"><h1 style="font-size:2rem;margin-bottom:0.5rem">Invitation Not Found</h1><p style="color:#666">This invitation link may be invalid or expired.</p></div></body></html>`,
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  await Invitation.updateOne(
    { _id: invitation._id },
    { $inc: { visitCount: 1 } }
  );

  const inv = invitation as Record<string, unknown>;
  const templateId = inv.templateId as string;
  const templateDir = join(process.cwd(), "public", "templates", templateId);

  let html: string;
  try {
    html = await readFile(join(templateDir, "index.html"), "utf-8");
  } catch {
    return new NextResponse("Template not found", { status: 404 });
  }

  const groomFirst = (inv.groomFirstName as string) || "Groom";
  const brideFirst = (inv.brideFirstName as string) || "Bride";

  const wishes = await Wish.find({
    invitationId: inv._id,
    approved: true,
  })
    .sort({ createdAt: -1 })
    .lean();

  const invitePayload = {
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
      events: ((inv.events || []) as Array<Record<string, unknown>>).map(
        (e) => ({
          name: e.name,
          date: e.date,
          time: e.time,
          venue: e.venue,
          venueAddress: e.venueAddress,
          mapUrl: e.mapUrl,
        })
      ),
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
        (inv.customMessage as string) ||
        "Two souls, one royal journey.",
    },
    wishes: wishes.map((w) => {
      const wish = w as Record<string, unknown>;
      return {
        id: (wish._id as { toString(): string }).toString(),
        name: wish.name,
        message: wish.message,
        relation: "Well-Wisher",
        blessings: 0,
      };
    }),
  };

  const safeJson = escapeJsonForScript(JSON.stringify(invitePayload));
  const safeSlug = escapeJsonForScript(JSON.stringify(inv.slug));

  const dataScript = `<script>
window.__INVITE_DATA__ = ${safeJson};
window.__INVITE_SLUG__ = ${safeSlug};
</script>`;

  const baseTag = `<base href="/templates/${templateId}/">`;

  if (!html.includes("<base ")) {
    html = html.replace("<head>", `<head>\n${baseTag}`);
  }

  html = html.replace("</head>", `${dataScript}\n</head>`);

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30",
    },
  });
}
