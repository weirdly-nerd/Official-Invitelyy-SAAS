"use client";

import { createContext, useContext, useEffect, useState, useCallback, useRef, ReactNode } from "react";

interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  plan: string;
  planExpiresAt?: string;
  role?: "user" | "admin";
  isAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Waits before asking again when the session check itself fails. */
const RETRY_DELAYS_MS = [600, 1800];

/** The signed-in user, or null when the server says nobody is. Throws when it couldn't tell. */
async function fetchSession(): Promise<User | null> {
  let res = await fetch("/api/auth/me");
  if (res.status === 401) {
    const refreshed = await fetch("/api/auth/refresh", { method: "POST" });
    if (refreshed.status === 401) return null;
    if (!refreshed.ok) throw new Error(`Session refresh failed (${refreshed.status})`);
    res = await fetch("/api/auth/me");
    if (res.status === 401) return null;
  }
  if (!res.ok) throw new Error(`Session check failed (${res.status})`);
  const data = (await res.json()) as { user: User };
  return data.user;
}

/** A dropped connection or a server hiccup is not a sign-out, so try again before giving up. */
async function fetchSessionWithRetry(): Promise<User | null> {
  for (const delay of RETRY_DELAYS_MS) {
    try {
      return await fetchSession();
    } catch (err: unknown) {
      console.warn("[auth] session check failed, retrying", err);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  return fetchSession();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Goes up on every session change, so a slow check can't undo a newer sign-in or sign-out. */
  const sessionVersion = useRef(0);

  const scheduleTokenRefresh = useCallback(() => {
    // Refresh 5 minutes before the 1-hour expiry, then keep refreshing.
    const tick = () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = setTimeout(async () => {
        try {
          const res = await fetch("/api/auth/refresh", { method: "POST" });
          if (res.ok) tick();
        } catch (err: unknown) {
          console.warn("[auth] token refresh failed", err);
        }
      }, 55 * 60 * 1000);
    };
    tick();
  }, []);

  const refreshUser = useCallback(async () => {
    const version = ++sessionVersion.current;
    try {
      const current = await fetchSessionWithRetry();
      if (version !== sessionVersion.current) return;
      setUser(current);
      if (current) scheduleTokenRefresh();
    } catch (err: unknown) {
      // Still unknown: keep whoever was signed in instead of signing them out.
      console.warn("[auth] session check failed", err);
    } finally {
      if (version === sessionVersion.current) setLoading(false);
    }
  }, [scheduleTokenRefresh]);

  /** Shows a user the server has just signed in. */
  const startSession = (signedIn: User) => {
    sessionVersion.current += 1;
    setUser(signedIn);
    setLoading(false);
    scheduleTokenRefresh();
  };

  useEffect(() => {
    const first = setTimeout(() => void refreshUser(), 0);
    return () => {
      clearTimeout(first);
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    startSession(data.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    startSession(data.user);
  };

  const logout = async () => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    await fetch("/api/auth/logout", { method: "POST" });
    sessionVersion.current += 1;
    setUser(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
