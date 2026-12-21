import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import { readFileSync } from "fs";
import { join } from "path";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  await connectDB();
  const { slug } = await params;
  const invitation = await Invitation.findOne({
    slug: slug.toLowerCase(),
    status: "live",
  }).lean();

  if (!invitation) {
    return new NextResponse("Invitation not found", { status: 404 });
  }

  await Invitation.updateOne(
    { _id: invitation._id },
    { $inc: { visitCount: 1 } }
  );

  const templateId = invitation.templateId;
  const templateDir = join(process.cwd(), "public", "templates", templateId);
  let html: string;
  try {
    html = readFileSync(join(templateDir, "index.html"), "utf-8");
  } catch {
    return new NextResponse("Template not found", { status: 404 });
  }

  const inv = invitation as Record<string, unknown>;
  const brideName = `${inv.brideFirstName || ""} ${inv.brideLastName || ""}`.trim();
  const groomName = `${inv.groomFirstName || ""} ${inv.groomLastName || ""}`.trim();
  const brideFirst = (inv.brideFirstName as string) || "Bride";
  const groomFirst = (inv.groomFirstName as string) || "Groom";
  const weddingDate = inv.weddingDate
    ? new Date(inv.weddingDate as string)
    : null;
  const dateFormatted = weddingDate
    ? weddingDate.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
  const family = (inv.familyDetails || {}) as Record<string, string>;
  const events = (inv.events || []) as Array<{
    name: string;
    date: string;
    time: string;
    venue: string;
    venueAddress: string;
    mapUrl?: string;
  }>;

  if (templateId === "royal-gateway") {
    html = patchRoyalGateway(html, {
      groomFirst,
      brideFirst,
      groomName,
      brideName,
      dateFormatted,
      weddingDate,
      family,
      events,
      slug: inv.slug as string,
      customMessage: inv.customMessage as string,
    });
  } else if (templateId === "royal-burgundy") {
    html = patchRoyalBurgundy(html, {
      groomFirst,
      brideFirst,
      groomName,
      brideName,
      dateFormatted,
      weddingDate,
      family,
      events,
      slug: inv.slug as string,
      customMessage: inv.customMessage as string,
    });
  }

  // Build the data payload that the template's JS expects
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
      events: (events || []).map((e) => ({
        name: e.name,
        date: e.date,
        time: e.time,
        venue: e.venue,
        venueAddress: e.venueAddress,
        mapUrl: e.mapUrl,
      })),
      gallery: [],
      showRsvp: inv.showRsvp,
      showWishesWall: inv.showWishesWall,
      showCountdown: inv.showCountdown,
      showMap: inv.showMap,
      customMessage: inv.customMessage,
      familyDetails: inv.familyDetails,
    },
    settings: {
      defaultPalette: "royal-crimson",
      hashtag: `#${groomFirst}Weds${brideFirst}`,
      coupleQuote: (inv.customMessage as string) || `Two souls, one royal journey.`,
    },
    wishes: [],
  };

  const invId = (inv._id as { toString(): string }).toString();

  // Intercept the template's API fetch so it gets our data instead of calling a nonexistent endpoint
  const interceptScript = `<script>
(function(){
  var __data = ${JSON.stringify(invitePayload)};
  var __invId = ${JSON.stringify(invId)};
  var origFetch = window.fetch;
  window.fetch = function(url, opts) {
    if (typeof url !== 'string') return origFetch.apply(this, arguments);

    // Intercept initial data load
    if (url.includes('/api/backend/public/invite/') && !url.includes('/rsvp') && !url.includes('/wish')) {
      return Promise.resolve(new Response(JSON.stringify(__data), {
        status: 200, headers: {'Content-Type': 'application/json'}
      }));
    }

    // Intercept RSVP submission — transform body format
    if (url.includes('/api/backend/public/invite/') && url.includes('/rsvp')) {
      var newOpts = Object.assign({}, opts);
      if (opts && opts.body) {
        try {
          var b = JSON.parse(opts.body);
          newOpts.body = JSON.stringify({
            guestName: b.name,
            attending: b.attending === 'accept' ? 'yes' : 'no',
            guestCount: b.guests || 1,
            message: b.blessings || '',
            phone: ''
          });
        } catch(e) {}
      }
      return origFetch.call(this, '/api/invitations/' + __invId + '/rsvp', newOpts);
    }

    // Intercept wish submission
    if (url.includes('/api/backend/public/invite/') && url.includes('/wish')) {
      return origFetch.call(this, '/api/invitations/' + __invId + '/wishes', opts);
    }

    return origFetch.apply(this, arguments);
  };
  window.__INVITE_DATA__ = __data.invite;
})();
</script>`;
  html = html.replace("</head>", `${interceptScript}\n</head>`);

  // Rewrite relative asset paths to absolute paths pointing to public/templates/[templateId]/
  const baseTag = `<base href="/templates/${templateId}/">`;
  if (!html.includes("<base ")) {
    html = html.replace("<head>", `<head>\n${baseTag}`);
    // But base tag won't fix root-absolute paths, so no issue since they're already relative
  }

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

interface PatchData {
  groomFirst: string;
  brideFirst: string;
  groomName: string;
  brideName: string;
  dateFormatted: string;
  weddingDate: Date | null;
  family: Record<string, string>;
  events: Array<{
    name: string;
    date: string;
    time: string;
    venue: string;
    venueAddress: string;
    mapUrl?: string;
  }>;
  slug: string;
  customMessage?: string;
}

function escHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function patchRoyalGateway(html: string, d: PatchData): string {
  // Title
  html = html.replace(
    /Rahul\s*&amp;\s*Priya/g,
    `${escHtml(d.groomFirst)} &amp; ${escHtml(d.brideFirst)}`
  );
  html = html.replace(
    /Rahul\s*&\s*Priya/g,
    `${d.groomFirst} & ${d.brideFirst}`
  );

  // Individual names
  html = html.replace(/RAHUL VERMA/g, d.groomName.toUpperCase());
  html = html.replace(/PRIYA SHARMA/g, d.brideName.toUpperCase());
  html = html.replace(/>RAHUL</g, `>${d.groomFirst.toUpperCase()}<`);
  html = html.replace(/>PRIYA</g, `>${d.brideFirst.toUpperCase()}<`);
  html = html.replace(/R\s*&amp;\s*P/g, `${d.groomFirst[0]} &amp; ${d.brideFirst[0]}`);

  // Family
  if (d.family.groomFather) {
    html = html.replace(/Suresh Verma/g, d.family.groomFather);
    html = html.replace(/SURESH VERMA/g, d.family.groomFather.toUpperCase());
  }
  if (d.family.groomMother) {
    html = html.replace(/Anita Verma/g, d.family.groomMother);
    html = html.replace(/ANITA VERMA/g, d.family.groomMother.toUpperCase());
  }
  if (d.family.brideFather) {
    html = html.replace(/Rakesh Sharma/g, d.family.brideFather);
    html = html.replace(/RAKESH SHARMA/g, d.family.brideFather.toUpperCase());
  }
  if (d.family.brideMother) {
    html = html.replace(/Sunita Sharma/g, d.family.brideMother);
    html = html.replace(/SUNITA SHARMA/g, d.family.brideMother.toUpperCase());
  }

  // "Son of X & Y" / "Daughter of X & Y"
  if (d.family.groomFather && d.family.groomMother) {
    html = html.replace(
      /Son of Suresh Verma &amp; Anita Verma/,
      `Son of ${escHtml(d.family.groomFather)} &amp; ${escHtml(d.family.groomMother)}`
    );
  }
  if (d.family.brideFather && d.family.brideMother) {
    html = html.replace(
      /Daughter of Rakesh Sharma &amp; Sunita Sharma/,
      `Daughter of ${escHtml(d.family.brideFather)} &amp; ${escHtml(d.family.brideMother)}`
    );
  }

  // Date
  if (d.dateFormatted) {
    html = html.replace(/SUNDAY, 31 JANUARY/g, d.dateFormatted.replace(/,?\s*\d{4}$/, "").toUpperCase());
    html = html.replace(/2027/g, d.weddingDate ? String(d.weddingDate.getFullYear()) : "2027");
    html = html.replace(/31 January 2027/g, d.dateFormatted.replace(/^[^,]+,\s*/, ""));
    html = html.replace(/Sunday, 31 January 2027/gi, d.dateFormatted);
  }

  // Hashtag
  html = html.replace(
    /#RahulWedsPriya/g,
    `#${d.groomFirst}Weds${d.brideFirst}`
  );

  return html;
}

function patchRoyalBurgundy(html: string, d: PatchData): string {
  // Title
  html = html.replace(
    /Rahul\s*&amp;\s*Priya/g,
    `${escHtml(d.groomFirst)} &amp; ${escHtml(d.brideFirst)}`
  );
  html = html.replace(
    /Rahul\s*&\s*Priya/g,
    `${d.groomFirst} & ${d.brideFirst}`
  );

  // The React SPA bundle has hardcoded data — we inject __INVITE_DATA__
  // which the bundle can read (if it supports it), or the string replacements
  // in the bundle will work for the visible text
  return html;
}
