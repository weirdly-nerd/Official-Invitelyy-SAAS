import { NextResponse } from "next/server";
import type { z } from "zod";
import { getAuthUser } from "./auth";
import { firstIssue } from "./invite/schema";
import { rateLimit, type RateResult } from "./rate-limit";

export interface AuthedUser {
  _id: { toString(): string };
  name: string;
  email: string;
  role?: "user" | "admin";
  plan?: string;
  suspended?: boolean;
}

export function jsonError(message: string, status: number, headers?: Record<string, string>) {
  return NextResponse.json({ error: message }, { status, headers });
}

export function tooMany(r: RateResult) {
  return jsonError("Too many requests — please wait a moment and try again.", 429, { "Retry-After": String(r.retryAfter) });
}

/** Admins are users with role "admin", or whose email is listed in ADMIN_EMAILS. */
export function isAdmin(user: Pick<AuthedUser, "email" | "role"> | null): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  const list = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(user.email.toLowerCase());
}

type Guard = { user: AuthedUser; error?: undefined } | { user?: undefined; error: NextResponse };

export async function requireUser(): Promise<Guard> {
  const user = (await getAuthUser()) as AuthedUser | null;
  if (!user) return { error: jsonError("Please sign in to continue.", 401) };
  if (user.suspended) return { error: jsonError("This account is suspended. Contact support.", 403) };
  return { user };
}

export async function requireAdmin(): Promise<Guard> {
  const guard = await requireUser();
  if (guard.error) return guard;
  if (!isAdmin(guard.user)) return { error: jsonError("Admins only.", 403) };
  return guard;
}

export async function readJson<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<{ data: z.infer<T>; error?: undefined } | { data?: undefined; error: NextResponse }> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { error: jsonError("Request body must be JSON.", 400) };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return { error: jsonError(firstIssue(parsed.error), 422) };
  return { data: parsed.data };
}

export function limitOrNull(key: string, limit: number, windowMs: number): NextResponse | null {
  const r = rateLimit(key, limit, windowMs);
  return r.ok ? null : tooMany(r);
}

export function serverError(context: string, err: unknown) {
  console.error(`[${context}]`, err);
  return jsonError("Something went wrong on our side. Please try again.", 500);
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}
