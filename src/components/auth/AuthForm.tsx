"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import GoogleButton from "@/components/ui/GoogleButton";
import { useAuth } from "@/context/AuthContext";
import { safeNext } from "@/lib/safe-next";

type Mode = "login" | "register";

const COPY: Record<Mode, { title: string; sub: string; cta: string; busy: string; swap: string; swapCta: string }> = {
  login: {
    title: "Welcome back.",
    sub: "Sign in to edit your invitation and read your RSVPs.",
    cta: "Log in",
    busy: "Signing in…",
    swap: "New to Invitelyy?",
    swapCta: "Create an account",
  },
  register: {
    title: "Let's begin.",
    sub: "Create a free account to save your invitation, upload photographs and publish.",
    cta: "Create account",
    busy: "Creating your account…",
    swap: "Already have an account?",
    swapCta: "Log in",
  },
};

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading: checkingSession, login, register } = useAuth();
  const legacyTemplate = params.get("template");
  const next = safeNext(params.get("next"), legacyTemplate ? `/create?template=${encodeURIComponent(legacyTemplate)}` : "/dashboard");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const c = COPY[mode];
  const swapHref = `${mode === "login" ? "/register" : "/login"}${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`;

  // Runs after signing in here, and for anyone who arrives already signed in.
  useEffect(() => {
    if (user) router.replace(next);
  }, [user, next, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") await login(email, password);
      else await register(name, email, password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession || user) {
    return <Loader2 className="animate-spin text-charcoal" aria-label="Loading" />;
  }

  return (
    <div className="w-full max-w-[420px]">
      <h1 className="display text-[clamp(40px,6vw,54px)]">{c.title}</h1>
      <p className="lede mt-3">{c.sub}</p>

      <form onSubmit={onSubmit} className="mt-9 grid gap-5" noValidate={false}>
        {error && (
          <p role="alert" className="rounded-[10px] border border-[#C9A6A0] bg-[#F7EEEB] px-4 py-3 text-[14px] text-[#7F3F35]">
            {error}
          </p>
        )}
        {mode === "register" && (
          <label>
            <span className="label">Your name</span>
            <input className="field" required autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        )}
        <label>
          <span className="label">Email</span>
          <input type="email" className="field" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </label>
        <label>
          <span className="label">Password</span>
          <input
            type="password"
            className="field"
            required
            minLength={mode === "register" ? 8 : undefined}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {mode === "register" && <span className="mt-1.5 block text-[12px] text-charcoal/75">At least 8 characters.</span>}
        </label>
        <button type="submit" className="btn mt-1 w-full" disabled={loading}>
          {loading && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
          {loading ? c.busy : c.cta}
        </button>
        <div className="flex items-center gap-3 text-[12px] text-charcoal/70" aria-hidden="true">
          <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
        </div>
        <GoogleButton redirectTo={next} />
      </form>

      <p className="mt-8 text-[14px] text-charcoal">
        {c.swap}{" "}
        <Link href={swapHref} className="font-semibold text-espresso underline underline-offset-4">
          {c.swapCta}
        </Link>
      </p>
    </div>
  );
}
