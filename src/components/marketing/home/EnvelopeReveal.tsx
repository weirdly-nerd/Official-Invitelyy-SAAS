"use client";

import { useEffect, useRef, useState } from "react";
import TemplateCover from "@/components/invite/TemplateCover";
import type { TemplateConfig } from "@/lib/invite/types";

interface EnvelopeRevealProps {
  template: TemplateConfig;
  className?: string;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Scroll-driven cream stationery envelope with a white inner liner.
 * As the user scrolls the envelope into view, the pointed flap unfolds 180deg
 * upward and an invitation card rises partway out of the V-pocket—remaining
 * nestled inside so it feels unmistakably like an invitation tucked within.
 */
export default function EnvelopeReveal({ template, className = "" }: EnvelopeRevealProps) {
  const envelopeRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [manualState, setManualState] = useState<"auto" | "open" | "closed">("auto");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);

    let rafId = 0;
    const measure = () => {
      rafId = 0;
      const el = envelopeRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Closed when the envelope body enters the lower screen; fully unfolded
      // with the invitation peeking out once it reaches comfortable reading height.
      const startY = vh * 0.9;
      const endY = vh * 0.34;
      const raw = (startY - rect.top) / Math.max(1, startY - endY);
      setScrollProgress(clamp01(raw));
    };

    const onScrollOrResize = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    return () => {
      mq.removeEventListener("change", syncMotion);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const progress =
    manualState === "open" ? 1 : manualState === "closed" ? 0 : reducedMotion ? 1 : scrollProgress;

  // Stage 1 (0 -> 0.56): Top pointed flap unfolds 0deg -> 180deg
  const flapP = smoothstep(0, 0.56, progress);
  const flapDeg = flapP * 180;
  const flapIsOpen = flapDeg > 90;

  // Stage 2 (0.34 -> 1.0): Invitation rises partway out of the V-pocket
  const cardP = smoothstep(0.34, 1.0, progress);
  // Kept below the unfolded pointed flap tip so the white-lined apex frames the peeking card
  const cardTranslateY = 12 - cardP * 40;
  const cardScale = 0.96 + cardP * 0.04;

  const closedFlapShadowOpacity = clamp01(1 - flapP * 2.1);

  const toggleEnvelope = () => {
    setManualState((prev) => {
      if (prev === "auto") return progress > 0.5 ? "closed" : "open";
      return prev === "open" ? "closed" : "open";
    });
  };

  return (
    <div className={`relative mx-auto w-full max-w-[490px] select-none ${className}`}>
      {/* Vertical headroom reserved for the 70%-tall unfolded flap */}
      <div className="pt-[50%] sm:pt-[48%]">
        <div
          ref={envelopeRef}
          role="button"
          tabIndex={0}
          onClick={toggleEnvelope}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleEnvelope();
            }
          }}
          aria-pressed={progress > 0.5}
          aria-label={
            progress > 0.5
              ? "Envelope unfolded, showing wedding invitation inside. Click to close."
              : "Closed wedding envelope. Scroll or click to unfold."
          }
          className="group relative aspect-[440/305] w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-gold"
        >
          {/* Ambient ground shadow under envelope */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[4%] -bottom-3 h-7 rounded-full bg-espresso/20 blur-md transition-opacity duration-300"
            style={{ opacity: 0.45 + cardP * 0.25 }}
          />

          {/* LAYER 1 (z-10): Envelope back body & white inner pocket liner */}
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[4px] shadow-[0_14px_34px_-16px_rgba(53,43,39,0.28)]">
            <svg viewBox="0 0 440 305" className="h-full w-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="env-liner" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FDFCFA" />
                  <stop offset="100%" stopColor="#F3F2EE" />
                </linearGradient>
                <filter id="env-paper" x="0%" y="0%" width="100%" height="100%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch" result="noise" />
                  <feColorMatrix type="matrix" values="0 0 0 0 0.22  0 0 0 0 0.18  0 0 0 0 0.15  0 0 0 0.035 0" in="noise" result="tint" />
                  <feComposite in="SourceGraphic" in2="tint" operator="over" />
                </filter>
              </defs>
              <rect x="0" y="0" width="440" height="305" fill="#E6DEC8" />
              <rect x="5" y="2" width="430" height="300" fill="url(#env-liner)" filter="url(#env-paper)" />
              <line x1="0" y1="1.5" x2="440" y2="1.5" stroke="#D5CCB4" strokeWidth="1.5" />
            </svg>
          </div>

          {/* LAYER 2 (z-40 closed -> z-15 open): 3D Pointed Top Flap */}
          <div
            className="pointer-events-none absolute left-0 top-0 w-full"
            style={{
              height: "70%",
              zIndex: flapIsOpen ? 15 : 40,
              transformOrigin: "top center",
              transformStyle: "preserve-3d",
              transform: `perspective(1350px) rotateX(${flapDeg}deg)`,
              transition: manualState !== "auto" ? "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)" : undefined,
            }}
          >
            {/* Front face (closed cream exterior) */}
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: "hidden",
                filter: `drop-shadow(0 ${8 * closedFlapShadowOpacity}px ${12 * closedFlapShadowOpacity}px rgba(53,43,39,${0.18 * closedFlapShadowOpacity}))`,
              }}
            >
              <svg viewBox="0 0 440 214" className="h-full w-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="env-flap-outer" x1="0.2" y1="0" x2="0.8" y2="1">
                    <stop offset="0%" stopColor="#EFE9D7" />
                    <stop offset="65%" stopColor="#E6DEC8" />
                    <stop offset="100%" stopColor="#DDD4BC" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0,2 Q 0,0 4,0 L 436,0 Q 440,0 440,2 L 240,192 Q 220,210 200,192 Z"
                  fill="url(#env-flap-outer)"
                  stroke="#D8CEB5"
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* Back face (unfolded white inner paper liner with cream edge rim) */}
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateX(180deg)",
              }}
            >
              <svg viewBox="0 0 440 214" className="h-full w-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="env-flap-inner" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F5F4F0" />
                    <stop offset="100%" stopColor="#FFFFFF" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0,212 L 0,196 L 200,18 Q 220,0 240,18 L 440,196 L 440,212 Z"
                  fill="#E4DBC4"
                  stroke="#D6CCB3"
                  strokeWidth="1"
                />
                <path
                  d="M 9,212 L 9,198 L 203,26 Q 220,10 237,26 L 431,198 L 431,212 Z"
                  fill="url(#env-flap-inner)"
                />
                <line x1="9" y1="211.5" x2="431" y2="211.5" stroke="#E2DCD0" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          {/* LAYER 3 (z-20): Invitation Card Slot — clipped at bottom/sides, open at top so it pops partway out */}
          <div
            className="pointer-events-none absolute inset-0 z-20"
            style={{ clipPath: "inset(-140% 2px 3px 2px)" }}
          >
            <div
              className="mx-auto w-[76%] overflow-hidden rounded-[3px] border border-espresso/10 bg-cream"
              style={{
                transform: `translate3d(0, ${cardTranslateY}%, 0) scale(${cardScale})`,
                transformOrigin: "bottom center",
                boxShadow: `0 ${6 + cardP * 14}px ${18 + cardP * 24}px -8px rgba(53,43,39,${0.18 + cardP * 0.22})`,
                transition: manualState !== "auto" ? "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)" : undefined,
                willChange: "transform",
              }}
            >
              <TemplateCover template={template} />
            </div>
          </div>

          {/* LAYER 4 (z-30): Front Cream Pocket with V-Notch & Diagonal Fold Seams */}
          <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[4px]">
            <svg viewBox="0 0 440 305" className="h-full w-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="env-side-left" x1="0" y1="0" x2="1" y2="0.6">
                  <stop offset="0%" stopColor="#EBE3CF" />
                  <stop offset="100%" stopColor="#E1D9C2" />
                </linearGradient>
                <linearGradient id="env-side-right" x1="1" y1="0" x2="0" y2="0.6">
                  <stop offset="0%" stopColor="#E9E1CC" />
                  <stop offset="100%" stopColor="#DFD6BE" />
                </linearGradient>
                <linearGradient id="env-bottom-flap" x1="0.5" y1="0" x2="0.5" y2="1">
                  <stop offset="0%" stopColor="#EAE2CE" />
                  <stop offset="100%" stopColor="#DDD4BC" />
                </linearGradient>
              </defs>

              <path
                d="M 0,4 L 166,124 L 274,124 L 440,4 L 440,14 L 274,132 L 166,132 L 0,14 Z"
                fill="#352B27"
                opacity="0.06"
              />

              <path
                d="M 0,2 L 170,126 L 0,303 Z"
                fill="url(#env-side-left)"
                stroke="#D6CCB2"
                strokeWidth="0.9"
              />

              <path
                d="M 440,2 L 270,126 L 440,303 Z"
                fill="url(#env-side-right)"
                stroke="#D6CCB2"
                strokeWidth="0.9"
              />

              <path
                d="M 0,305 L 154,128 Q 163,121 174,121 L 266,121 Q 277,121 286,128 L 440,305 Z"
                fill="url(#env-bottom-flap)"
                stroke="#D3C8AC"
                strokeWidth="1"
              />

              <path
                d="M 0.5,2 L 0.5,304.5 L 439.5,304.5 L 439.5,2"
                fill="none"
                stroke="#CFC4A8"
                strokeWidth="1"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Subtle status / manual toggle caption */}
      <div className="mt-5 flex items-center justify-between text-[12.5px] text-charcoal/80">
        <span className="font-sans text-[14px] font-medium tracking-[-0.01em] text-espresso">Riya &amp; Aryan, Udaipur</span>
        <button
          type="button"
          onClick={toggleEnvelope}
          className="rounded-full border border-line bg-ivory px-3 py-1 text-[11.5px] font-medium text-charcoal transition hover:border-line-strong hover:text-espresso"
        >
          {progress > 0.5 ? "Close envelope" : "Unfold envelope"}
        </button>
      </div>
    </div>
  );
}
