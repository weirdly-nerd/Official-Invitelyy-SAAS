"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { ArrowRight, ImagePlus } from "lucide-react";
import TemplateCover from "@/components/invite/TemplateCover";
import Reveal from "@/components/ui/Reveal";
import { PALETTE_PRESETS } from "@/lib/invite/catalog";
import { FONT_LABELS, FONT_STACKS } from "@/lib/invite/fonts";
import { SAMPLE_CONTENT, SAMPLE_PHOTOS } from "@/lib/invite/sample";
import type { FontKey, InvitationContent, Ornament, TemplateConfig } from "@/lib/invite/types";

const FONTS: FontKey[] = ["italiana", "cormorant", "playfair", "cinzel"];
const ORNAMENTS: [Ornament, string][] = [
  ["line", "Hairline"],
  ["botanical", "Olive leaves"],
  ["florals", "Peonies"],
  ["lotus", "Lotus"],
  ["mandala", "Mandala"],
];
const PHOTOS = [SAMPLE_PHOTOS.field, SAMPLE_PHOTOS.lakeside, SAMPLE_PHOTOS.mandap];
const PALETTES = ["ivory", "champagne", "sage", "rose"] as const;

interface ShowcaseProps {
  template: TemplateConfig;
}

/** A working miniature of the editor: every control updates the card. */
export default function PersonalizationShowcase({ template }: ShowcaseProps) {
  const [p1, setP1] = useState("Riya");
  const [p2, setP2] = useState("Aryan");
  const [date, setDate] = useState("2027-02-13");
  const [venue, setVenue] = useState("Taj Lake Palace, Udaipur, Rajasthan");
  const [message, setMessage] = useState("Together with our families, we invite you to celebrate the beginning of our forever.");
  const [photo, setPhoto] = useState(PHOTOS[0]);
  const [uploaded, setUploaded] = useState<string | null>(null);
  const [font, setFont] = useState<FontKey>("italiana");
  const [palette, setPalette] = useState<(typeof PALETTES)[number]>("ivory");
  const [ornament, setOrnament] = useState<Ornament>("line");

  useEffect(() => () => (uploaded ? URL.revokeObjectURL(uploaded) : undefined), [uploaded]);

  function onUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) return;
    const url = URL.createObjectURL(file);
    setUploaded(url);
    setPhoto(url);
  }

  const content: InvitationContent = useMemo(() => {
    const [venueName, ...rest] = venue.split(",");
    return {
      ...SAMPLE_CONTENT,
      templateId: template.id,
      partnerOne: p1,
      partnerTwo: p2,
      weddingDate: date,
      couplePhoto: photo,
      invitationMessage: message,
      events: [{ id: "e1", name: "Wedding Ceremony", date, startTime: "17:00", venueName: venueName.trim(), venueAddress: rest.join(",").trim() || venueName }],
      design: { headingFont: font, palette, ornament },
    };
  }, [template.id, p1, p2, date, photo, message, venue, font, palette, ornament]);

  const input = "field !min-h-[42px] !py-2 !text-[14px]";

  return (
    <section aria-labelledby="personalize-title" className="section bg-beige/70">
      <div className="shell">
        <Reveal className="max-w-[680px]">
          <p className="eyebrow">Personalization</p>
          <h2 id="personalize-title" className="display mt-3.5 text-[clamp(32px,4vw,52px)]">
            Every little detail, just the way you imagined.
          </h2>
          <p className="lede mt-4">Try it here — this is the real editor in miniature. Change anything and watch the card follow.</p>
        </Reveal>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <form className="card grid gap-6 p-6 sm:p-8" onSubmit={(e) => e.preventDefault()} aria-label="Customise the sample invitation">
            <fieldset className="grid gap-4 sm:grid-cols-2">
              <legend className="eyebrow mb-3">The couple</legend>
              <label>
                <span className="label">Partner one</span>
                <input className={input} value={p1} maxLength={24} onChange={(e) => setP1(e.target.value)} />
              </label>
              <label>
                <span className="label">Partner two</span>
                <input className={input} value={p2} maxLength={24} onChange={(e) => setP2(e.target.value)} />
              </label>
              <label>
                <span className="label">Wedding date</span>
                <input type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label>
                <span className="label">Venue</span>
                <input className={input} value={venue} maxLength={80} onChange={(e) => setVenue(e.target.value)} />
              </label>
              <label className="sm:col-span-2">
                <span className="label">Message</span>
                <textarea className="field !min-h-[72px] !text-[14px]" value={message} maxLength={140} onChange={(e) => setMessage(e.target.value)} />
              </label>
            </fieldset>

            <fieldset>
              <legend className="label">Photograph</legend>
              <div className="flex flex-wrap items-center gap-2">
                {[...PHOTOS, ...(uploaded ? [uploaded] : [])].map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setPhoto(src)}
                    aria-pressed={photo === src}
                    aria-label={i < PHOTOS.length ? `Sample photograph ${i + 1}` : "Your photograph"}
                    className="h-12 w-12 overflow-hidden rounded-full bg-cover bg-center ring-offset-2 ring-offset-cream transition duration-200 active:scale-95 aria-pressed:ring-2 aria-pressed:ring-espresso"
                    style={{ backgroundImage: `url(${src})` }}
                  />
                ))}
                <label className="flex h-12 cursor-pointer items-center gap-2 rounded-full border border-dashed px-4 text-[13px] text-charcoal transition duration-200 active:scale-[0.98] hover:border-espresso hover:text-espresso" style={{ borderColor: "var(--line-strong)" }}>
                  <ImagePlus size={16} aria-hidden="true" /> Upload yours
                  <input type="file" accept="image/*" className="sr-only" onChange={onUpload} />
                </label>
              </div>
              <p className="mt-2 text-[12px] text-charcoal/70">Your photo stays on this device — nothing is uploaded from this demo.</p>
            </fieldset>

            <div className="grid gap-6 sm:grid-cols-2">
              <fieldset>
                <legend className="label">Typography</legend>
                <div className="grid grid-cols-2 gap-2">
                  {FONTS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFont(f)}
                      aria-pressed={font === f}
                      className="min-h-[44px] rounded-[11px] border border-line px-3 py-2 text-left text-[17px] transition duration-200 active:scale-[0.98] hover:border-espresso aria-pressed:border-espresso aria-pressed:bg-ivory"
                      style={{ fontFamily: FONT_STACKS[f] }}
                    >
                      {FONT_LABELS[f].split(" ")[0]}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="label">Colour</legend>
                <div className="flex flex-wrap gap-2.5">
                  {PALETTES.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setPalette(k)}
                      aria-pressed={palette === k}
                      aria-label={PALETTE_PRESETS[k].label}
                      title={PALETTE_PRESETS[k].label}
                      className="grid h-11 w-11 place-items-center rounded-full border border-line ring-offset-2 ring-offset-cream transition duration-200 active:scale-95 aria-pressed:ring-2 aria-pressed:ring-espresso"
                      style={{ background: PALETTE_PRESETS[k].colors.background }}
                    >
                      <span className="h-4 w-4 rounded-full" style={{ background: PALETTE_PRESETS[k].colors.accent }} />
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="sm:col-span-2">
                <span className="label">Decoration</span>
                <select className={input} value={ornament} onChange={(e) => setOrnament(e.target.value as Ornament)}>
                  {ORNAMENTS.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </form>

          <div className="lg:sticky lg:top-28">
            <div className="relative mx-auto max-w-[460px]">
              <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.5deg] rounded-[4px] bg-champagne" aria-hidden="true" />
              <div className="stationery relative overflow-hidden rounded-[4px]" aria-live="polite" aria-label="Live preview of the sample invitation">
                <TemplateCover template={template} content={content} showMessage />
              </div>
            </div>
            <div className="mt-10 text-center">
              <Link href={`/create?template=${template.id}`} className="btn">
                Start with this design <ArrowRight size={15} className="arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
