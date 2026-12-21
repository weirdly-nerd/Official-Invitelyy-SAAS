import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Invitation from "@/lib/models/Invitation";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body);

  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const notes = payment.notes || {};
    try {
      await connectDB();
      if (notes.type?.startsWith("plan:")) {
        const plan = notes.type.split(":")[1];
        const months = plan === "business_yearly" ? 12 : 1;
        await User.findByIdAndUpdate(notes.userId, {
          plan,
          planExpiresAt: new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000),
        });
      } else if (notes.invitationId) {
        // Payment unlocks publishing; the couple still chooses their link.
        await Invitation.findOneAndUpdate(
          { _id: notes.invitationId, userId: notes.userId },
          { paidAmount: payment.amount / 100, paymentId: payment.id }
        );
      }
    } catch (err) {
      console.error("Webhook processing error:", err);
    }
  }

  return NextResponse.json({ received: true });
}
