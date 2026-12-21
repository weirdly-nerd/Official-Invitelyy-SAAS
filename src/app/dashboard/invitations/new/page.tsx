"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { templates } from "@/lib/templates";
import { formatPrice } from "@/lib/utils";
import PhotoUploader from "@/components/ui/PhotoUploader";

interface EventForm {
  name: string;
  date: string;
  time: string;
  venue: string;
  venueAddress: string;
  mapUrl: string;
}

const steps = ["Template", "Couple", "Family", "Events", "Features"];

export default function NewInvitationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedTemplate = searchParams.get("template") || "";

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [templateId, setTemplateId] = useState(preselectedTemplate);
  const [slug, setSlug] = useState("");
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [checkingSlug, setCheckingSlug] = useState(false);

  const [brideFirstName, setBrideFirstName] = useState("");
  const [brideLastName, setBrideLastName] = useState("");
  const [groomFirstName, setGroomFirstName] = useState("");
  const [groomLastName, setGroomLastName] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [story, setStory] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);

  const [brideFather, setBrideFather] = useState("");
  const [brideMother, setBrideMother] = useState("");
  const [groomFather, setGroomFather] = useState("");
  const [groomMother, setGroomMother] = useState("");

  const [events, setEvents] = useState<EventForm[]>([
    { name: "Wedding Ceremony", date: "", time: "", venue: "", venueAddress: "", mapUrl: "" },
  ]);

  const [showRsvp, setShowRsvp] = useState(true);
  const [showWishesWall, setShowWishesWall] = useState(true);
  const [showScratchReveal, setShowScratchReveal] = useState(true);
  const [showCountdown, setShowCountdown] = useState(true);
  const [showMap, setShowMap] = useState(true);
  const [customMessage, setCustomMessage] = useState("");

  useEffect(() => {
    if (!slug || slug.length < 3) {
      setSlugAvailable(null);
      return;
    }
    const timer = setTimeout(async () => {
      setCheckingSlug(true);
      try {
        const res = await fetch(`/api/invitations/check-slug?slug=${slug}`);
        const data = await res.json();
        setSlugAvailable(data.available);
      } catch {
        setSlugAvailable(null);
      } finally {
        setCheckingSlug(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [slug]);

  const addEvent = () => {
    setEvents([...events, { name: "", date: "", time: "", venue: "", venueAddress: "", mapUrl: "" }]);
  };

  const removeEvent = (index: number) => {
    setEvents(events.filter((_, i) => i !== index));
  };

  const updateEvent = (index: number, field: keyof EventForm, value: string) => {
    const updated = [...events];
    updated[index] = { ...updated[index], [field]: value };
    setEvents(updated);
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      const payload = {
        slug,
        templateId,
        brideFirstName,
        brideLastName,
        groomFirstName,
        groomLastName,
        weddingDate,
        story,
        photos,
        familyDetails: { brideFather, brideMother, groomFather, groomMother },
        events: events.filter((e) => e.name && e.date),
        showRsvp,
        showWishesWall,
        showScratchReveal,
        showCountdown,
        showMap,
        customMessage,
      };
      let res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        await fetch("/api/auth/refresh", { method: "POST" });
        res = await fetch("/api/invitations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/dashboard/invitations/${data.invitation._id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create invitation");
    } finally {
      setLoading(false);
    }
  };

  const selectedTemplate = templates.find((t) => t.id === templateId);

  const inputCls =
    "w-full px-4 py-3 rounded-xl border border-ink/[0.08] bg-white text-ink text-[13.5px] focus:outline-none focus:ring-2 focus:ring-maroon/20 focus:border-maroon/30 transition-all placeholder:text-ink/30";
  const labelCls = "block text-[12.5px] font-medium text-ink/60 mb-1.5";

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-[22px] font-semibold text-ink mb-1">Create New Invitation</h1>
      <p className="text-ink/45 text-[13px] mb-7">Fill in your details step by step</p>

      {/* Step Indicator */}
      <div className="flex items-center gap-1 mb-7">
        {steps.map((label, i) => (
          <button
            key={label}
            onClick={() => i + 1 <= step && setStep(i + 1)}
            className="flex items-center gap-1.5 group"
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold transition-all ${
                step === i + 1
                  ? "bg-maroon text-white shadow-[0_2px_8px_-2px_rgba(176,58,99,.4)]"
                  : step > i + 1
                  ? "bg-emerald-100 text-emerald-600"
                  : "bg-ink/[0.06] text-ink/35"
              }`}
            >
              {step > i + 1 ? "✓" : i + 1}
            </span>
            <span
              className={`text-[12px] font-medium hidden sm:inline ${
                step === i + 1 ? "text-ink" : step > i + 1 ? "text-emerald-600" : "text-ink/35"
              }`}
            >
              {label}
            </span>
            {i < steps.length - 1 && (
              <span className={`w-6 h-px mx-1 ${step > i + 1 ? "bg-emerald-200" : "bg-ink/[0.08]"}`} />
            )}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl px-4 py-3 text-[13px] mb-5">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-ink/[0.06] p-6 md:p-8">
        {/* Step 1: Template & Slug */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className={labelCls}>Choose a template</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTemplateId(t.id)}
                    className={`rounded-xl border-2 overflow-hidden text-left transition-all ${
                      templateId === t.id
                        ? "border-maroon ring-2 ring-maroon/20"
                        : "border-ink/[0.06] hover:border-maroon/20"
                    }`}
                  >
                    <div className="aspect-[3/4] relative bg-gradient-to-b from-[#FBF0F3] to-[#F3DDE4] overflow-hidden">
                      <Image
                        src={t.previewImage}
                        alt={t.name}
                        fill
                        className="object-cover object-top"
                        sizes="200px"
                      />
                      {templateId === t.id && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-maroon flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="text-[12px] font-semibold text-ink truncate">{t.name}</p>
                      <p className="text-[11px] text-maroon font-bold">{formatPrice(t.price)}</p>
                    </div>
                  </button>
                ))}
              </div>
              {selectedTemplate && (
                <p className="text-[12px] text-ink/40 mt-2">
                  Selected: <span className="text-ink font-medium">{selectedTemplate.name}</span> — {selectedTemplate.description}
                </p>
              )}
            </div>

            <div>
              <label className={labelCls}>Claim your link</label>
              <div className="flex items-center border border-ink/[0.08] rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-maroon/20 focus-within:border-maroon/30">
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  className="flex-1 px-4 py-3 bg-transparent text-ink text-[13.5px] focus:outline-none placeholder:text-ink/30"
                  placeholder="priya-and-rahul"
                />
                <span className="px-4 py-3 bg-ink/[0.03] text-ink/40 text-[12.5px] border-l border-ink/[0.08]">
                  .invitelyy.com
                </span>
              </div>
              {slug.length >= 3 && (
                <p className={`text-[11.5px] mt-1.5 ${checkingSlug ? "text-ink/40" : slugAvailable ? "text-emerald-600" : "text-red-500"}`}>
                  {checkingSlug ? "Checking..." : slugAvailable ? "✓ Available!" : "✗ Already taken"}
                </p>
              )}
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!templateId || !slug || slug.length < 3 || slugAvailable === false}
              className="w-full px-6 py-3 rounded-xl bg-maroon text-white text-[13.5px] font-semibold hover:bg-maroon-deep transition-colors disabled:opacity-40"
            >
              Next: Couple Details
            </button>
          </div>
        )}

        {/* Step 2: Couple Details */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-[16px] font-semibold text-ink">Couple Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Bride&apos;s First Name</label><input type="text" value={brideFirstName} onChange={(e) => setBrideFirstName(e.target.value)} className={inputCls} placeholder="Priya" /></div>
              <div><label className={labelCls}>Bride&apos;s Last Name</label><input type="text" value={brideLastName} onChange={(e) => setBrideLastName(e.target.value)} className={inputCls} placeholder="Sharma" /></div>
              <div><label className={labelCls}>Groom&apos;s First Name</label><input type="text" value={groomFirstName} onChange={(e) => setGroomFirstName(e.target.value)} className={inputCls} placeholder="Rahul" /></div>
              <div><label className={labelCls}>Groom&apos;s Last Name</label><input type="text" value={groomLastName} onChange={(e) => setGroomLastName(e.target.value)} className={inputCls} placeholder="Kapoor" /></div>
            </div>
            <div><label className={labelCls}>Wedding Date</label><input type="date" value={weddingDate} onChange={(e) => setWeddingDate(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Your Love Story (optional)</label><textarea rows={4} value={story} onChange={(e) => setStory(e.target.value)} className={`${inputCls} resize-none`} placeholder="How you met, your journey together..." /></div>
            <div><label className={labelCls}>Photos (optional)</label><PhotoUploader photos={photos} onChange={setPhotos} max={30} /></div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 px-6 py-3 rounded-xl border border-ink/[0.08] text-ink/50 text-[13.5px] font-medium hover:bg-ink/[0.03]">Back</button>
              <button onClick={() => setStep(3)} className="flex-1 px-6 py-3 rounded-xl bg-maroon text-white text-[13.5px] font-semibold hover:bg-maroon-deep transition-colors">Next: Family</button>
            </div>
          </div>
        )}

        {/* Step 3: Family Details */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-[16px] font-semibold text-ink">Family Details <span className="text-ink/35 font-normal">(optional)</span></h2>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Bride&apos;s Father</label><input type="text" value={brideFather} onChange={(e) => setBrideFather(e.target.value)} className={inputCls} placeholder="Mr. Sharma" /></div>
              <div><label className={labelCls}>Bride&apos;s Mother</label><input type="text" value={brideMother} onChange={(e) => setBrideMother(e.target.value)} className={inputCls} placeholder="Mrs. Sharma" /></div>
              <div><label className={labelCls}>Groom&apos;s Father</label><input type="text" value={groomFather} onChange={(e) => setGroomFather(e.target.value)} className={inputCls} placeholder="Mr. Kapoor" /></div>
              <div><label className={labelCls}>Groom&apos;s Mother</label><input type="text" value={groomMother} onChange={(e) => setGroomMother(e.target.value)} className={inputCls} placeholder="Mrs. Kapoor" /></div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 px-6 py-3 rounded-xl border border-ink/[0.08] text-ink/50 text-[13.5px] font-medium hover:bg-ink/[0.03]">Back</button>
              <button onClick={() => setStep(4)} className="flex-1 px-6 py-3 rounded-xl bg-maroon text-white text-[13.5px] font-semibold hover:bg-maroon-deep transition-colors">Next: Events</button>
            </div>
          </div>
        )}

        {/* Step 4: Events */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-ink">Events & Functions</h2>
              <button onClick={addEvent} className="text-[12.5px] text-maroon font-medium hover:underline">+ Add Event</button>
            </div>
            {events.map((event, i) => (
              <div key={i} className="border border-ink/[0.06] rounded-xl p-4 space-y-3 bg-ink/[0.01]">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-semibold text-ink/60">Event {i + 1}</span>
                  {events.length > 1 && (
                    <button onClick={() => removeEvent(i)} className="text-[11px] text-red-400 hover:text-red-600">Remove</button>
                  )}
                </div>
                <input type="text" value={event.name} onChange={(e) => updateEvent(i, "name", e.target.value)} className={inputCls} placeholder="Event name (e.g., Mehendi, Sangeet)" />
                <div className="grid grid-cols-2 gap-3">
                  <input type="date" value={event.date} onChange={(e) => updateEvent(i, "date", e.target.value)} className={inputCls} />
                  <input type="time" value={event.time} onChange={(e) => updateEvent(i, "time", e.target.value)} className={inputCls} />
                </div>
                <input type="text" value={event.venue} onChange={(e) => updateEvent(i, "venue", e.target.value)} className={inputCls} placeholder="Venue name" />
                <input type="text" value={event.venueAddress} onChange={(e) => updateEvent(i, "venueAddress", e.target.value)} className={inputCls} placeholder="Full address" />
                <input type="url" value={event.mapUrl} onChange={(e) => updateEvent(i, "mapUrl", e.target.value)} className={inputCls} placeholder="Google Maps link (optional)" />
              </div>
            ))}
            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="flex-1 px-6 py-3 rounded-xl border border-ink/[0.08] text-ink/50 text-[13.5px] font-medium hover:bg-ink/[0.03]">Back</button>
              <button onClick={() => setStep(5)} className="flex-1 px-6 py-3 rounded-xl bg-maroon text-white text-[13.5px] font-semibold hover:bg-maroon-deep transition-colors">Next: Features</button>
            </div>
          </div>
        )}

        {/* Step 5: Features & Submit */}
        {step === 5 && (
          <div className="space-y-5">
            <h2 className="text-[16px] font-semibold text-ink">Features & Settings</h2>
            <div className="space-y-2">
              {[
                { label: "RSVP Form", desc: "Let guests mark attendance", checked: showRsvp, onChange: setShowRsvp },
                { label: "Wishes Wall", desc: "Public wall for guest blessings", checked: showWishesWall, onChange: setShowWishesWall },
                { label: "Scratch to Reveal", desc: "Guests scratch to see the date", checked: showScratchReveal, onChange: setShowScratchReveal },
                { label: "Countdown Timer", desc: "Live countdown to the wedding", checked: showCountdown, onChange: setShowCountdown },
                { label: "Live Map", desc: "Embedded Google Maps for venues", checked: showMap, onChange: setShowMap },
              ].map((f) => (
                <label key={f.label} className="flex items-center justify-between p-3.5 border border-ink/[0.06] rounded-xl cursor-pointer hover:bg-ink/[0.02] transition-colors">
                  <div>
                    <p className="text-[13px] font-medium text-ink">{f.label}</p>
                    <p className="text-[11.5px] text-ink/40">{f.desc}</p>
                  </div>
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={f.checked}
                      onChange={(e) => f.onChange(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-ink/10 rounded-full peer-checked:bg-maroon transition-colors" />
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm peer-checked:translate-x-4 transition-transform" />
                  </div>
                </label>
              ))}
            </div>
            <div>
              <label className={labelCls}>Custom Message (optional)</label>
              <textarea rows={3} value={customMessage} onChange={(e) => setCustomMessage(e.target.value)} className={`${inputCls} resize-none`} placeholder="A personal message for your guests..." />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(4)} className="flex-1 px-6 py-3 rounded-xl border border-ink/[0.08] text-ink/50 text-[13.5px] font-medium hover:bg-ink/[0.03]">Back</button>
              <button onClick={handleSubmit} disabled={loading} className="flex-1 px-6 py-3 rounded-xl bg-maroon text-white text-[13.5px] font-semibold hover:bg-maroon-deep transition-colors disabled:opacity-40">
                {loading ? "Creating..." : "Create Invitation"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
