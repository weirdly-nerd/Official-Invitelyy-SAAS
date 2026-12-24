"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CloudOff, Eye, Loader2, Monitor, Smartphone, X } from "lucide-react";
import DeviceFrame, { type Device } from "@/components/invite/DeviceFrame";
import TemplateExplorer from "@/components/marketing/TemplateExplorer";
import Wordmark from "@/components/ui/Wordmark";
import { useAuth } from "@/context/AuthContext";
import { EVENT_PRESETS, newEvent, withPreviewFallbacks } from "@/lib/invite/builder";
import type { CategoryDef } from "@/lib/invite/catalog";
import { hasVenue } from "@/lib/invite/resolve";
import type { Occasion, TemplateConfig } from "@/lib/invite/types";
import StepCouple from "./StepCouple";
import StepDesign from "./StepDesign";
import StepEvents from "./StepEvents";
import StepOccasion from "./StepOccasion";
import StepPublish from "./StepPublish";
import { useInvitationDraft, type SaveState } from "./useInvitationDraft";

const STEPS = [
  { key: "occasion", title: "Occasion", heading: "What are we celebrating?", sub: "We'll suggest the right events and wording." },
  { key: "template", title: "Design", heading: "Choose your design.", sub: "You can switch at any time — your details carry over." },
  { key: "couple", title: "Couple", heading: "Tell us about the two of you.", sub: "Names, photographs, families and a few words." },
  { key: "events", title: "Events", heading: "Plan the celebrations.", sub: "Add every function, with its own time and venue." },
  { key: "style", title: "Style", heading: "Make it feel like you.", sub: "Fonts, colours and decoration. Every change is optional." },
  { key: "preview", title: "Preview", heading: "See it as your guests will.", sub: "Check it on a phone and on a computer." },
  { key: "publish", title: "Publish", heading: "Choose your link and share.", sub: "Publish when it feels right — you can edit afterwards." },
] as const;

interface BuilderProps {
  templates: TemplateConfig[];
  categories: CategoryDef[];
  initialTemplate: string;
  initialId: string | null;
  /** Index into STEPS; 0 starts a new invitation at the occasion step */
  initialStep?: number;
  appUrl: string;
  priceInr: number;
}

function SaveBadge({ save }: { save: SaveState }) {
  const map: Record<SaveState["kind"], React.ReactNode> = {
    idle: null,
    saving: (
      <>
        <Loader2 size={13} className="animate-spin" aria-hidden="true" /> Saving…
      </>
    ),
    saved: (
      <>
        <Check size={13} aria-hidden="true" /> Saved
      </>
    ),
    local: (
      <>
        <CloudOff size={13} aria-hidden="true" /> Saved on this device
      </>
    ),
    error: <span className="text-[#9A4A3F]">Not saved — {save.message}</span>,
  };
  return (
    <p className="hidden items-center gap-1.5 text-[12.5px] text-charcoal md:flex" role="status" aria-live="polite">
      {map[save.kind]}
    </p>
  );
}

function DeviceToggle({ device, onChange }: { device: Device; onChange: (d: Device) => void }) {
  return (
    <div className="inline-flex rounded-full border border-line bg-cream p-1" role="group" aria-label="Preview device">
      {(
        [
          ["mobile", Smartphone, "Mobile"],
          ["desktop", Monitor, "Desktop"],
        ] as const
      ).map(([d, Icon, label]) => (
        <button
          key={d}
          type="button"
          aria-pressed={device === d}
          onClick={() => onChange(d)}
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-charcoal transition aria-pressed:bg-espresso aria-pressed:text-ivory"
        >
          <Icon size={13} aria-hidden="true" /> {label}
        </button>
      ))}
    </div>
  );
}

export default function Builder({ templates, categories, initialTemplate, initialId, initialStep = 0, appUrl, priceInr }: BuilderProps) {
  const { user, loading: authLoading } = useAuth();
  const signedIn = Boolean(user);
  const draft = useInvitationDraft({ initialId, initialTemplate, signedIn, authLoading });
  const { content, update } = draft;
  const [step, setStep] = useState(initialStep || (initialId ? 2 : 0));
  const [device, setDevice] = useState<Device>("mobile");
  const [overlay, setOverlay] = useState(false);

  const template = useMemo(() => templates.find((t) => t.id === content.templateId) ?? templates[0], [templates, content.templateId]);
  const previewContent = useMemo(() => withPreviewFallbacks(content), [content]);
  const current = STEPS[step];
  const designRetired = draft.ready && !templates.some((t) => t.id === content.templateId);
  const isPreview = current.key === "preview";

  // Keep the current step visible in the horizontally scrolling step bar.
  useEffect(() => {
    document.querySelector('[aria-current="step"]')?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [step]);

  useEffect(() => {
    if (!overlay) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOverlay(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [overlay]);

  function go(i: number) {
    setStep(Math.max(0, Math.min(STEPS.length - 1, i)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function chooseOccasion(o: Occasion) {
    const untouched = content.events.every((e) => !hasVenue(e) && !e.startTime);
    update({ occasion: o, ...(untouched ? { events: EVENT_PRESETS[o].slice(0, o === "wedding" ? 2 : 1).map((n) => newEvent(n)) } : {}) });
  }

  if (draft.loadError) {
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <p className="display text-[40px]">{draft.loadError}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/dashboard" className="btn">
              Your invitations
            </Link>
            <Link href="/create" className="btn btn-outline">
              Start a new one
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const live = { template, content: previewContent };

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <header className="sticky top-0 z-40 border-b border-line bg-ivory/92 backdrop-blur-md">
        <div className="flex h-16 items-center gap-4 px-4 sm:px-6">
          <Wordmark />
          <SaveBadge save={draft.save} />
          <div className="ml-auto flex items-center gap-2">
            {!signedIn && !authLoading && (
              <Link href="/login?next=/create" className="btn btn-outline btn-sm hidden sm:inline-flex">
                Sign in to save
              </Link>
            )}
            {signedIn && (
              <Link href="/dashboard" className="btn btn-outline btn-sm">
                Dashboard
              </Link>
            )}
            <button type="button" className="btn btn-sm lg:hidden" onClick={() => setOverlay(true)}>
              <Eye size={14} aria-hidden="true" /> Preview
            </button>
          </div>
        </div>
        <nav aria-label="Builder steps" className="no-scrollbar overflow-x-auto border-t border-line">
          <ol className="flex min-w-max px-2 sm:px-4">
            {STEPS.map((s, i) => (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === step ? "step" : undefined}
                  className="group flex items-center gap-2 border-b-2 border-transparent px-3 py-3 text-[13px] font-medium text-charcoal transition hover:text-espresso aria-[current=step]:border-espresso aria-[current=step]:text-espresso"
                >
                  <span
                    className={`grid h-6 w-6 place-items-center rounded-full text-[11px] ${
                      i < step ? "bg-sage text-ivory" : i === step ? "bg-espresso text-ivory" : "border border-line"
                    }`}
                  >
                    {i < step ? <Check size={12} aria-hidden="true" /> : i + 1}
                  </span>
                  {s.title}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      {!draft.ready ? (
        <div className="grid flex-1 place-items-center">
          <Loader2 className="animate-spin text-charcoal" aria-label="Loading your invitation" />
        </div>
      ) : isPreview ? (
        <main id="main" className="flex flex-1 flex-col bg-beige/60">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => go(step - 1)}>
              <ArrowLeft size={14} aria-hidden="true" /> Back to Edit
            </button>
            <DeviceToggle device={device} onChange={setDevice} />
            <button type="button" className="btn btn-sm" onClick={() => go(step + 1)}>
              Continue to publish <ArrowRight size={14} className="arrow" aria-hidden="true" />
            </button>
          </div>
          <div className="relative min-h-[70vh] flex-1 px-4 pb-6 sm:px-6">
            <DeviceFrame device={device} live={live} title="Full preview of your invitation" className="absolute inset-0 mx-4 mb-6 sm:mx-6" />
          </div>
        </main>
      ) : (
        <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(380px,44%)]">
          <main id="main" className="min-w-0 px-4 pb-32 pt-10 sm:px-8 lg:px-12">
            <p className="eyebrow">
              Step {step + 1} of {STEPS.length}
            </p>
            <h1 className="display mt-3 text-[clamp(34px,4.2vw,52px)]">{current.heading}</h1>
            <p className="lede mt-2">{current.key === "style" && template.interactive ? "Choose which sections your guests see." : current.sub}</p>
            {designRetired && (
              <p role="alert" className="mt-6 rounded-[12px] border border-gold/60 bg-champagne/40 px-4 py-3 text-[14px]">
                This invitation uses a classic design that the new editor can&apos;t change. Choose a design in the{" "}
                <button type="button" className="font-semibold underline underline-offset-2" onClick={() => go(1)}>
                  Design step
                </button>{" "}
                to keep editing — your names, events and photographs carry over. Your published page stays as it is until you save.
              </p>
            )}
            <div className="mt-10">
              {current.key === "occasion" && <StepOccasion value={content.occasion} onChange={chooseOccasion} />}
              {current.key === "template" && (
                <TemplateExplorer templates={templates} categories={categories} selectedId={content.templateId} onSelect={(templateId) => update({ templateId })} />
              )}
              {current.key === "couple" && <StepCouple content={content} update={update} signedIn={signedIn} isInteractive={Boolean(template.interactive)} />}
              {current.key === "events" && <StepEvents content={content} update={update} signedIn={signedIn} />}
              {current.key === "style" && <StepDesign content={content} template={template} update={update} />}
              {current.key === "publish" && (
                <StepPublish
                  content={content}
                  template={template}
                  invitationId={draft.id}
                  currentSlug={draft.slug}
                  isLive={draft.status === "live"}
                  signedIn={signedIn}
                  user={user ? { name: user.name, email: user.email } : null}
                  ensureSaved={draft.ensureSaved}
                  onPublished={(s) => {
                    draft.setSlug(s);
                    draft.setStatus("live");
                  }}
                  appUrl={appUrl}
                  priceInr={priceInr}
                />
              )}
            </div>
          </main>

          <aside className="sticky top-[113px] hidden h-[calc(100vh-113px)] flex-col border-l border-line bg-beige/60 lg:flex" aria-label="Live preview">
            <div className="flex items-center justify-between px-6 py-4">
              <p className="eyebrow">Live preview</p>
              <DeviceToggle device={device} onChange={setDevice} />
            </div>
            <div className="relative flex-1">
              <DeviceFrame device={device} live={live} title="Live preview of your invitation" className="absolute inset-0 mx-6 mb-6" />
            </div>
          </aside>
        </div>
      )}

      {draft.ready && !isPreview && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ivory/95 backdrop-blur-md lg:right-[44%]">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-8 lg:px-12">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => go(step - 1)} disabled={step === 0}>
              <ArrowLeft size={14} aria-hidden="true" /> Back
            </button>
            {step < STEPS.length - 1 && (
              <button type="button" className="btn btn-sm" onClick={() => go(step + 1)}>
                Next: {STEPS[step + 1].title} <ArrowRight size={14} className="arrow" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {overlay && (
        <div role="dialog" aria-modal="true" aria-label="Preview" className="fixed inset-0 z-50 flex flex-col bg-beige">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-ivory px-4 py-3">
            <DeviceToggle device={device} onChange={setDevice} />
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setOverlay(false)} autoFocus>
              <X size={14} aria-hidden="true" /> Back to Edit
            </button>
          </div>
          <div className="relative flex-1">
            <DeviceFrame device={device} live={live} title="Preview of your invitation" className="absolute inset-0 m-3" />
          </div>
        </div>
      )}
    </div>
  );
}
