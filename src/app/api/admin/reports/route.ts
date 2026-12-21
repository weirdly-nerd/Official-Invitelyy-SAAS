import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin, serverError } from "@/lib/api";
import { ReportModel } from "@/lib/models/Platform";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const raw = req.nextUrl.searchParams.get("status") ?? "open";
  const status = (["open", "resolved", "dismissed", "all"] as const).find((s) => s === raw) ?? "open";
  try {
    await connectDB();
    const filter = status === "all" ? {} : { status };
    const rows = await ReportModel.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    return NextResponse.json({
      reports: rows.map((r) => ({ _id: String(r._id), invitationId: String(r.invitationId), slug: r.slug, reason: r.reason, details: r.details ?? "", status: r.status, createdAt: r.createdAt })),
    });
  } catch (err: unknown) {
    return serverError("admin:reports", err);
  }
}
