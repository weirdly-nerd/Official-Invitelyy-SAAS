"use client";

import { useCallback, useEffect, useState } from "react";

/** GETs an admin endpoint and exposes reload; errors are surfaced, never swallowed. */
export function useAdminData<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(url, { cache: "no-store" });
      const body = (await res.json().catch(() => ({}))) as T & { error?: string };
      if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
      setData(body);
      setError("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    const id = window.setTimeout(() => void reload(), 0);
    return () => window.clearTimeout(id);
  }, [reload]);

  return { data, error, loading, reload };
}

/** Sends a JSON mutation and returns an error message, or "" on success. */
export async function adminSend(url: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: unknown): Promise<string> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (res.ok) return "";
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    return data.error || `Request failed (${res.status})`;
  } catch (err: unknown) {
    return err instanceof Error ? err.message : "Network error";
  }
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toFixed(v < 10 ? 1 : 0)} ${units[i]}`;
}
