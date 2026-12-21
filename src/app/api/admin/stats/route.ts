import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin, serverError } from "@/lib/api";
import Invitation from "@/lib/models/Invitation";
import Rsvp from "@/lib/models/Rsvp";
import User from "@/lib/models/User";
import { AssetModel, DailyStatModel, ReportModel } from "@/lib/models/Platform";

const DAYS = 30;

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  try {
    await connectDB();
    const since = new Date(Date.now() - (DAYS - 1) * 86_400_000).toISOString().slice(0, 10);
    const [users, invitations, live, rsvps, openReports, storage, daily, topTemplates] = await Promise.all([
      User.countDocuments(),
      Invitation.countDocuments(),
      Invitation.countDocuments({ status: "live" }),
      Rsvp.countDocuments(),
      ReportModel.countDocuments({ status: "open" }),
      AssetModel.aggregate<{ _id: string; bytes: number; files: number }>([{ $group: { _id: "$kind", bytes: { $sum: "$bytes" }, files: { $sum: 1 } } }]),
      DailyStatModel.find({ day: { $gte: since } }).lean(),
      Invitation.aggregate<{ _id: string; count: number }>([
        { $group: { _id: { $ifNull: ["$content.templateId", "$templateId"] }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
    ]);

    const days = Array.from({ length: DAYS }, (_, i) => new Date(Date.now() - (DAYS - 1 - i) * 86_400_000).toISOString().slice(0, 10));
    const series = (metric: string) => days.map((day) => daily.find((d) => d.day === day && d.metric === metric)?.count ?? 0);

    return NextResponse.json({
      totals: { users, invitations, live, rsvps, openReports },
      storage: storage.map((s) => ({ kind: s._id, bytes: s.bytes, files: s.files })),
      days,
      series: { views: series("views"), rsvps: series("rsvps"), published: series("published"), signups: series("signups") },
      topTemplates: topTemplates.map((t) => ({ templateId: t._id, count: t.count })),
    });
  } catch (err: unknown) {
    return serverError("admin:stats", err);
  }
}
