import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin, serverError } from "@/lib/api";
import Invitation from "@/lib/models/Invitation";
import User from "@/lib/models/User";

const PAGE = 25;
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim().slice(0, 80);
  const status = sp.get("status");
  const page = Math.max(1, Number(sp.get("page")) || 1);
  try {
    await connectDB();
    const filter: Record<string, unknown> = {};
    if (status === "live" || status === "draft" || status === "expired") filter.status = status;
    if (q) {
      const rx = { $regex: escapeRegex(q), $options: "i" };
      filter.$or = [{ slug: rx }, { brideName: rx }, { groomName: rx }, { "content.partnerOne": rx }, { "content.partnerTwo": rx }];
    }
    const [rows, total] = await Promise.all([
      Invitation.find(filter)
        .select("slug status visibility brideName groomName content.partnerOne content.partnerTwo content.templateId templateId userId visitCount updatedAt paymentId")
        .sort({ updatedAt: -1 })
        .skip((page - 1) * PAGE)
        .limit(PAGE)
        .lean(),
      Invitation.countDocuments(filter),
    ]);
    const owners = await User.find({ _id: { $in: rows.map((r) => r.userId) } }).select("email").lean();
    const emailById = new Map(owners.map((o) => [String(o._id), o.email]));
    return NextResponse.json({
      invitations: rows.map((r) => {
        const c = (r as unknown as { content?: { partnerOne?: string; partnerTwo?: string; templateId?: string } }).content;
        return {
          _id: String(r._id),
          slug: r.slug,
          status: r.status,
          visibility: r.visibility ?? "unlisted",
          names: [c?.partnerOne || r.brideName, c?.partnerTwo || r.groomName].filter(Boolean).join(" & ") || "Untitled",
          templateId: c?.templateId || r.templateId,
          owner: emailById.get(String(r.userId)) ?? "—",
          views: r.visitCount ?? 0,
          paid: Boolean(r.paymentId),
          updatedAt: r.updatedAt,
        };
      }),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / PAGE)),
    });
  } catch (err: unknown) {
    return serverError("admin:invitations", err);
  }
}
