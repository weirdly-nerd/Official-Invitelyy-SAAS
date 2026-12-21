import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import { getRazorpay } from "@/lib/razorpay";
import { jsonError, readJson, requireUser, serverError } from "@/lib/api";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
});

/**
 * Verifies the checkout signature, then trusts only the order Razorpay holds:
 * the invitation, owner and amount come from the order's notes, not the client.
 */
export async function POST(req: NextRequest) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const body = await readJson(req, verifySchema);
  if (body.error) return body.error;
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body.data;

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return jsonError("Payments are not configured.", 503);
  const expected = Buffer.from(crypto.createHmac("sha256", secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex"));
  const given = Buffer.from(razorpay_signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) {
    return jsonError("Payment verification failed.", 400);
  }

  try {
    const order = await getRazorpay().orders.fetch(razorpay_order_id);
    const notes = (order.notes ?? {}) as Record<string, string>;
    if (notes.userId !== guard.user._id.toString() || !notes.invitationId) {
      return jsonError("This payment doesn't belong to your account.", 403);
    }
    await connectDB();
    const updated = await Invitation.findOneAndUpdate(
      { _id: notes.invitationId, userId: guard.user._id },
      { $set: { paymentId: razorpay_payment_id, paidAmount: Number(order.amount) / 100 } },
      { new: true }
    )
      .select("_id")
      .lean();
    if (!updated) return jsonError("Invitation not found.", 404);
    return NextResponse.json({ success: true, invitationId: notes.invitationId });
  } catch (err: unknown) {
    return serverError("payments:verify", err);
  }
}
