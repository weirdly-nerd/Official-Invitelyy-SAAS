import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import Rsvp from "@/lib/models/Rsvp";
import { jsonError, requireUser, serverError } from "@/lib/api";
import { isObjectId } from "@/lib/invite/server";

/** Guests reply through /api/public/invite/[slug]/rsvp; this route is owner-only. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const { id } = await params;
  if (!isObjectId(id)) return jsonError("Not found", 404);
  try {
    await connectDB();
    const invitation = await Invitation.findOne({ _id: id, userId: guard.user._id }).select("_id slug").lean();
    if (!invitation) return jsonError("Not found", 404);
    const rsvps = await Rsvp.find({ invitationId: id }).sort({ createdAt: -1 }).lean();

    if (req.nextUrl.searchParams.get("format") === "csv") {
      const cell = (v: unknown) => {
        const s = String(v ?? "");
        // Neutralise spreadsheet formulas and quote every cell.
        const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
        return `"${safe.replace(/"/g, '""')}"`;
      };
      const header = ["Name", "Attending", "Guests", "Phone", "Email", "Dietary", "Message", "Replied at"];
      const rows = rsvps.map((r) =>
        [r.guestName, r.attending === "yes" ? "Yes" : "No", r.guestCount, r.phone, r.email, r.dietary, r.message, new Date(r.createdAt).toISOString()]
          .map(cell)
          .join(",")
      );
      return new NextResponse([header.map(cell).join(","), ...rows].join("\r\n"), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="rsvps-${invitation.slug}.csv"`,
          "Cache-Control": "no-store",
        },
      });
    }
    return NextResponse.json({ rsvps });
  } catch (err: unknown) {
    return serverError("rsvp:list", err);
  }
}
