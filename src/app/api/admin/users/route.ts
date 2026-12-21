import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { isAdmin, requireAdmin, serverError } from "@/lib/api";
import Invitation from "@/lib/models/Invitation";
import User from "@/lib/models/User";

const PAGE = 25;

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  const page = Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1);
  try {
    await connectDB();
    const filter = q ? { $or: [{ name: { $regex: escapeRegex(q), $options: "i" } }, { email: { $regex: escapeRegex(q), $options: "i" } }] } : {};
    const [rows, total] = await Promise.all([
      User.find(filter).select("name email role suspended plan createdAt").sort({ createdAt: -1 }).skip((page - 1) * PAGE).limit(PAGE).lean(),
      User.countDocuments(filter),
    ]);
    const counts = await Invitation.aggregate<{ _id: unknown; n: number }>([
      { $match: { userId: { $in: rows.map((r) => r._id) } } },
      { $group: { _id: "$userId", n: { $sum: 1 } } },
    ]);
    const byId = new Map(counts.map((c) => [String(c._id), c.n]));
    return NextResponse.json({
      users: rows.map((u) => ({
        _id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role ?? "user",
        isAdmin: isAdmin({ email: u.email, role: u.role }),
        suspended: Boolean(u.suspended),
        createdAt: u.createdAt,
        invitations: byId.get(String(u._id)) ?? 0,
      })),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / PAGE)),
    });
  } catch (err: unknown) {
    return serverError("admin:users", err);
  }
}
