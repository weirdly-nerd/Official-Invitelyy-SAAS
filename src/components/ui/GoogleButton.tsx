"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface GoogleAccounts {
  accounts: {
    id: {
      initialize: (config: Record<string, unknown>) => void;
      renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
}

export default function GoogleButton({ redirectTo = "/dashboard" }: { redirectTo?: string }) {
  const btnRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [error, setError] = useState("");

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const handleCredential = async (res: { credential?: string }) => {
      setError("");

      if (!res.credential) {
        setError("Google sign-in was cancelled. Please try again.");
        return;
      }

      try {
        const r = await fetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential: res.credential }),
        });

        if (r.ok) {
          await refreshUser();
          router.push(redirectTo);
        } else {
          const data = await r.json().catch(() => ({}));
          setError(data.error || "Google sign-in failed. Please try again.");
        }
      } catch {
        setError("Network error. Please check your connection and try again.");
      }
    };

    const init = () => {
      const g = (window as unknown as { google?: GoogleAccounts }).google;
      if (!g || !btnRef.current) return;
      g.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredential,
        use_fedcm_for_prompt: false,
      });
      g.accounts.id.renderButton(btnRef.current, {
        theme: "outline",
        size: "large",
        width: btnRef.current.offsetWidth || 360,
        text: "continue_with",
      });
    };

    if ((window as unknown as { google?: GoogleAccounts }).google) {
      init();
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = init;
      document.body.appendChild(script);
    }
  }, [redirectTo, router, refreshUser]);

  return (
    <div className="w-full">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-3">
          {error}
        </div>
      )}
      <div ref={btnRef} className="w-full flex justify-center" />
    </div>
  );
}
