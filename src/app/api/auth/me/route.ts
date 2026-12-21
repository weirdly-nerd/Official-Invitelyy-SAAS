import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { isAdmin } from "@/lib/api";

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  return NextResponse.json({ user: { ...user, isAdmin: isAdmin(user) } });
}

export async function PUT(req: NextRequest) {
  await connectDB();
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, phone } = await req.json();
  const updated = await User.findByIdAndUpdate(
    user._id,
    { ...(name !== undefined && { name }), ...(phone !== undefined && { phone }) },
    { new: true }
  ).select("-password");

  return NextResponse.json({ user: updated });
}
