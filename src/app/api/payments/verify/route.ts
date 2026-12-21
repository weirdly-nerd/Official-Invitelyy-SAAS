import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getAuthUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Invitation from "@/lib/models/Invitation";

export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      plan,
      invitationId,
      amount,
    } = await req.json();

    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
    }

    await connectDB();

    if (plan) {
      const months = plan === "business_yearly" ? 12 : 1;
      const expiresAt = new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000);
      await User.findByIdAndUpdate(user._id, { plan, planExpiresAt: expiresAt });
    } else if (invitationId) {
      await Invitation.findOneAndUpdate(
        { _id: invitationId, userId: user._id },
        {
          status: "live",
          paidAmount: amount,
          paymentId: razorpay_payment_id,
          publishedAt: new Date(),
          expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("Verify error:", err);
    return NextResponse.json({ error: "Verification error" }, { status: 500 });
  }
}
