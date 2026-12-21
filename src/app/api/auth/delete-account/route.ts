import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Invitation from "@/lib/models/Invitation";
import Rsvp from "@/lib/models/Rsvp";
import Wish from "@/lib/models/Wish";

export async function DELETE(req: NextRequest) {
  await connectDB();
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const invitations = await Invitation.find({ userId: user._id }).select("_id");
  const invitationIds = invitations.map((i) => i._id);

  await Rsvp.deleteMany({ invitationId: { $in: invitationIds } });
  await Wish.deleteMany({ invitationId: { $in: invitationIds } });
  await Invitation.deleteMany({ userId: user._id });
  await User.findByIdAndDelete(user._id);

  const response = NextResponse.json({ message: "Account deleted." });
  response.cookies.set("accessToken", "", { maxAge: 0 });
  response.cookies.set("refreshToken", "", { maxAge: 0 });
  return response;
}
