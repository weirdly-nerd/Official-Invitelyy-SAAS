import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import { getRazorpay } from "@/lib/razorpay";
import { jsonError, limitOrNull, readJson, requireUser, serverError } from "@/lib/api";
import { getSettings } from "@/lib/invite/repository";
import { isObjectId } from "@/lib/invite/server";

const orderSchema = z.object({ invitationId: z.string().refine(isObjectId, "Choose an invitation to pay for") });

/** Creates a Razorpay order. Price comes from admin settings, never from the client. */
export async function POST(req: NextRequest) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const limited = limitOrNull(`order:${guard.user._id}`, 10, 10 * 60 * 1000);
  if (limited) return limited;
  const body = await readJson(req, orderSchema);
  if (body.error) return body.error;

  try {
    await connectDB();
    const invitation = await Invitation.findOne({ _id: body.data.invitationId, userId: guard.user._id }).select("_id paymentId").lean();
    if (!invitation) return jsonError("Not found", 404);
    if (invitation.paymentId) return jsonError("This invitation is already paid for.", 409);

    const { priceInr } = await getSettings();
    const order = await getRazorpay().orders.create({
      amount: priceInr * 100,
      currency: "INR",
      receipt: `inv_${String(invitation._id).slice(-10)}_${Date.now().toString(36)}`,
      notes: { userId: guard.user._id.toString(), type: "invitation", invitationId: String(invitation._id) },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err: unknown) {
    return serverError("payments:order", err);
  }
}
