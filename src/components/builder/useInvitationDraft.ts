"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DRAFT_KEY, blankContent } from "@/lib/invite/builder";
import type { InvitationContent } from "@/lib/invite/types";

export type SaveState = { kind: "idle" | "saving" | "saved" | "local" | "error"; message?: string };

interface ServerInvitation {
  _id: string;
  slug: string;
  status: string;
  content: InvitationContent;
}

interface Options {
  initialId: string | null;
  initialTemplate: string;
  signedIn: boolean;
  authLoading: boolean;
}

const SAVE_DELAY = 1200;

function readLocal(): InvitationContent | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as InvitationContent) : null;
  } catch {
    return null;
  }
}

/**
 * Owns the builder's content and keeps it saved: to the account when signed
 * in (create once, then PUT on change), otherwise to localStorage. A local
 * draft is adopted into the account after sign-in.
 */
export function useInvitationDraft({ initialId, initialTemplate, signedIn, authLoading }: Options) {
  const [content, setContent] = useState<InvitationContent>(() => blankContent(initialTemplate));
  const [id, setId] = useState<string | null>(initialId);
  const [slug, setSlug] = useState<string | undefined>();
  const [status, setStatus] = useState<string>("draft");
  const [ready, setReady] = useState(false);
  const [save, setSave] = useState<SaveState>({ kind: "idle" });
  const [loadError, setLoadError] = useState("");
  const dirty = useRef(false);
  const latest = useRef(content);
  const idRef = useRef(id);
  const inflight = useRef<Promise<string | null> | null>(null);
  const [localFailed, setLocalFailed] = useState(false);

  useEffect(() => {
    latest.current = content;
  }, [content]);
  useEffect(() => {
    idRef.current = id;
  }, [id]);

  // Initial load once auth is known.
  useEffect(() => {
    if (authLoading || ready) return;
    let cancelled = false;
    async function load() {
      if (initialId && signedIn) {
        try {
          const res = await fetch(`/api/invitations/${initialId}`);
          if (!res.ok) throw new Error(res.status === 404 ? "We couldn't find that invitation." : "We couldn't load your invitation.");
          const data = (await res.json()) as { invitation: ServerInvitation };
          if (cancelled) return;
          setContent(data.invitation.content);
          setSlug(data.invitation.slug);
          setStatus(data.invitation.status);
        } catch (err: unknown) {
          if (!cancelled) setLoadError(err instanceof Error ? err.message : "Loading failed.");
        }
      } else {
        const local = readLocal();
        if (local && !cancelled) {
          const fromUrl = new URLSearchParams(window.location.search).get("template");
          setContent(fromUrl ? { ...local, templateId: fromUrl } : local);
          dirty.current = signedIn; // adopt into the account
        }
      }
      if (!cancelled) setReady(true);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, initialId, ready, signedIn]);

  const persist = useCallback(async (): Promise<string | null> => {
    if (!signedIn) return null;
    if (inflight.current) await inflight.current;
    const run = (async () => {
      setSave({ kind: "saving" });
      const body = JSON.stringify({ content: latest.current });
      const current = idRef.current;
      try {
        const res = await fetch(current ? `/api/invitations/${current}` : "/api/invitations", {
          method: current ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body,
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string; invitation?: { _id: string; slug?: string; status?: string } };
        if (!res.ok) throw new Error(data.error || "Couldn't save");
        dirty.current = false;
        const newId = data.invitation?._id ?? current;
        if (!current && newId) {
          setId(newId);
          idRef.current = newId;
          if (data.invitation?.slug) setSlug(data.invitation.slug);
          window.localStorage.removeItem(DRAFT_KEY);
          const url = new URL(window.location.href);
          url.searchParams.set("id", newId);
          url.searchParams.delete("template");
          window.history.replaceState(null, "", url);
        }
        setSave({ kind: "saved" });
        return newId ?? null;
      } catch (err: unknown) {
        setSave({ kind: "error", message: err instanceof Error ? err.message : "Couldn't save" });
        return null;
      }
    })();
    inflight.current = run;
    const result = await run;
    inflight.current = null;
    return result;
  }, [signedIn]);

  // Debounced autosave.
  useEffect(() => {
    if (!ready) return;
    if (!signedIn) return; // written in update()
    if (!dirty.current) return;
    const t = window.setTimeout(() => void persist(), SAVE_DELAY);
    return () => window.clearTimeout(t);
  }, [content, ready, signedIn, persist]);

  const update = useCallback(
    (patch: Partial<InvitationContent>) => {
      dirty.current = true;
      const next = { ...latest.current, ...patch };
      latest.current = next;
      setContent(next);
      if (!signedIn) {
        try {
          window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
          setLocalFailed(false);
        } catch {
          setLocalFailed(true);
        }
      }
    },
    [signedIn]
  );

  /** Saves now (if needed) and returns the invitation id. */
  const ensureSaved = useCallback(async () => {
    if (idRef.current && !dirty.current) return idRef.current;
    return persist();
  }, [persist]);

  // Signed-out drafts live in this browser; report that instead of server state.
  const shownSave: SaveState = signedIn
    ? save
    : localFailed
      ? { kind: "error", message: "This browser couldn't keep your draft." }
      : { kind: ready ? "local" : "idle" };

  return { content, update, id, slug, setSlug, status, setStatus, ready, save: shownSave, loadError, ensureSaved };
}
