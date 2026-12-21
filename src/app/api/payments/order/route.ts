import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { razorpay } from "@/lib/razorpay";
import { getTemplateById } from "@/lib/templates";

const TEMPLATE_PRICE = 2000;

export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { templateId, invitationId } = await req.json();

    const template = getTemplateById(templateId);
    if (!template) return NextResponse.json({ error: "Invalid template" }, { status: 400 });
    const amount = TEMPLATE_PRICE;
    const notesType = `template:${templateId}`;

    const order = await razorpay.orders.create({
      amount: amount * 100, // paise
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
      notes: {
        userId: user._id.toString(),
        type: notesType,
        invitationId: invitationId || "",
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err: unknown) {
    console.error("Order error:", err);
    return NextResponse.json({ error: "Could not create order" }, { status: 500 });
  }
}
