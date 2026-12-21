import { NextRequest, NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { signAccessToken, signRefreshToken, hashPassword } from "@/lib/auth";
import { sendWelcomeEmail } from "@/lib/email";
import crypto from "crypto";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export async function POST(req: NextRequest) {
  try {
    const { credential } = await req.json();
    if (!credential) return NextResponse.json({ error: "Missing credential" }, { status: 400 });

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload?.email) {
      return NextResponse.json({ error: "Invalid Google token" }, { status: 401 });
    }

    await connectDB();
    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });
    let isNew = false;

    if (!user) {
      isNew = true;
      user = await User.create({
        name: payload.name || email.split("@")[0],
        email,
        password: hashPassword(crypto.randomBytes(32).toString("hex")),
        avatar: payload.picture,
        provider: "google",
      });
    }

    const accessToken = signAccessToken(user._id.toString());
    const refreshToken = signRefreshToken(user._id.toString());

    const res = NextResponse.json({
      user: { id: user._id, name: user.name, email: user.email, plan: user.plan },
    });
    res.cookies.set("accessToken", accessToken, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 60 * 60, path: "/",
    });
    res.cookies.set("refreshToken", refreshToken, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/",
    });

    if (isNew) sendWelcomeEmail(email, user.name);

    return res;
  } catch (err: unknown) {
    console.error("Google auth error:", err);
    return NextResponse.json({ error: "Google sign-in failed" }, { status: 500 });
  }
}
