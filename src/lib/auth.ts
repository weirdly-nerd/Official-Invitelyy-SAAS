import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { connectDB } from "./db";
import User from "./models/User";

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

export function hashPassword(password: string) {
  return bcrypt.hashSync(password, 12);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compareSync(password, hash);
}

export function signAccessToken(userId: string) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "1h" });
}

export function signRefreshToken(userId: string) {
  return jwt.sign({ userId }, JWT_REFRESH_SECRET, { expiresIn: "30d" });
}

export function verifyAccessToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token: string) {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as { userId: string };
  } catch {
    return null;
  }
}

export async function getAuthUser(req?: { cookies: { get: (name: string) => { value: string } | undefined } } | null) {
  let token: string | undefined;
  if (req && "cookies" in req && typeof req.cookies.get === "function") {
    token = req.cookies.get("accessToken")?.value;
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get("accessToken")?.value;
  }
  if (!token) return null;
  const payload = verifyAccessToken(token);
  if (!payload) return null;
  await connectDB();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const user = await User.findById(payload.userId).select("-password").lean() as any;
  return user;
}
