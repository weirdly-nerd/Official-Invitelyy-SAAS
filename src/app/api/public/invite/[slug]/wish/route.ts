import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Invitation from "@/lib/models/Invitation";
import Wish from "@/lib/models/Wish";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  await connectDB();
  const { slug } = await params;

  const invitation = await Invitation.findOne({
    slug: slug.toLowerCase(),
    status: "live",
  }).lean();
  if (!invitation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const wishes = await Wish.find({
    invitationId: (invitation as Record<string, unknown>)._id,
    approved: true,
  })
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({
    wishes: wishes.map((w) => {
      const wish = w as Record<string, unknown>;
      return {
        id: (wish._id as { toString(): string }).toString(),
        name: wish.name,
        message: wish.message,
        relation: "Well-Wisher",
        blessings: 0,
      };
    }),
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const { slug } = await params;
    const body = await req.json();

    const invitation = await Invitation.findOne({
      slug: slug.toLowerCase(),
      status: "live",
    });
    if (!invitation) {
      return NextResponse.json(
        { error: "Invitation not found or not live" },
        { status: 404 }
      );
    }

    const name = String(body.name || "").trim();
    const message = String(body.message || "").trim();
    if (!name || !message) {
      return NextResponse.json(
        { error: "Name and message are required" },
        { status: 400 }
      );
    }

    const wish = await Wish.create({
      invitationId: invitation._id,
      name,
      message,
    });

    return NextResponse.json(
      {
        wish: {
          id: wish._id.toString(),
          name: wish.name,
          message: wish.message,
          relation: body.relation || "Well-Wisher",
          blessings: 0,
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error("Public wish error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
