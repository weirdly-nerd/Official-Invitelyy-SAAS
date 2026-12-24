"use client";

import { RotateCcw } from "lucide-react";
import { ACCENT_SWATCHES, PALETTE_PRESETS } from "@/lib/invite/catalog";
import { BODY_FONTS, FONT_LABELS, FONT_STACKS, HEADING_FONTS } from "@/lib/invite/fonts";
import type { BorderStyle, DesignOverrides, ImageShape, InvitationContent, Ornament, TemplateConfig } from "@/lib/invite/types";

interface StepDesignProps {
  content: InvitationContent;
  template: TemplateConfig;
  update: (patch: Partial<InvitationContent>) => void;
}

const ORNAMENT_OPTIONS: [Ornament, string][] = [
  ["botanical", "Olive leaves"],
  ["florals", "Peonies"],
  ["lotus", "Lotus"],
  ["mandala", "Mandala"],
  ["paisley", "Paisley"],
  ["arch", "Jharokha arch"],
  ["line", "Fine rule"],
  ["none", "None"],
];
const BORDER_OPTIONS: [BorderStyle, string][] = [
  ["none", "None"],
  ["hairline", "Hairline"],
  ["double", "Double rule"],
  ["inset", "Corner jewels"],
  ["deckle", "Deckled"],
];
const SHAPE_OPTIONS: [ImageShape, string][] = [
  ["rect", "Classic"],
  ["arch", "Arch"],
  ["oval", "Oval"],
  ["circle", "Circle"],
  ["polaroid", "Polaroid"],
];
const BACKGROUNDS = ["#F8F5EF", "#FFFEFA", "#EDE5DA", "#F3F1E8", "#FAF2EF", "#2C2320"];
const FOCUS: [string, string][] = [
  ["50% 20%", "Top"],
  ["50% 35%", "Upper"],
  ["50% 50%", "Centre"],
  ["50% 70%", "Lower"],
];

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-6">
      <legend className="eyebrow pr-3">{title}</legend>
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

function Chips<T extends string>({ options, value, onChange, name }: { options: [T, string][]; value: T; onChange: (v: T) => void; name: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={name}>
      {options.map(([v, l]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className="rounded-full border border-line px-4 py-2 text-[13px] text-charcoal transition hover:border-espresso aria-checked:border-espresso aria-checked:bg-espresso aria-checked:text-ivory"
        >
          {l}
        </button>
      ))}
    </div>
  );
}

const SECTION_SWITCHES = [
  ["showCountdown", "Live countdown"],
  ["showMap", "Venue map"],
  ["showGallery", "Photo gallery"],
  ["showRsvp", "RSVP form"],
] as const;

function SectionSwitches({ content, update }: Pick<StepDesignProps, "content" | "update">) {
  return (
    <Group title="Sections">
      <div className="grid gap-3 sm:grid-cols-2">
        {SECTION_SWITCHES.map(([key, label]) => (
          <label key={key} className="flex cursor-pointer items-center justify-between gap-3 rounded-[12px] border border-line bg-cream px-4 py-3">
            <span className="text-[14px]">{label}</span>
            <input type="checkbox" checked={content[key]} onChange={(e) => update({ [key]: e.target.checked } as Partial<InvitationContent>)} className="peer sr-only" />
            <span
              aria-hidden="true"
              className="relative h-6 w-11 rounded-full bg-[#d8cfc3] transition peer-checked:bg-espresso peer-focus-visible:ring-2 peer-focus-visible:ring-gold after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-cream after:transition peer-checked:after:translate-x-5"
            />
          </label>
        ))}
      </div>
    </Group>
  );
}

export default function StepDesign(props: StepDesignProps) {
  const { content, template, update } = props;
  if (!template.interactive) return <DesignControls {...props} />;
  return (
    <div className="grid gap-8">
      <p className="rounded-[14px] bg-beige/70 px-5 py-4 text-[14px] text-charcoal">
        <span className="font-serif text-[18px] italic text-espresso">{template.name}</span> is drawn as one picture, so its lettering and colours stay as they are. You can choose which sections guests see.
      </p>
      <SectionSwitches content={content} update={update} />
    </div>
  );
}

function DesignControls({ content, template, update }: StepDesignProps) {
  const d = content.design;
  const set = (p: Partial<DesignOverrides>) => update({ design: { ...d, ...p } });
  const currentAccent = d.accent ?? (d.palette && d.palette !== "template" ? PALETTE_PRESETS[d.palette]?.colors.accent : template.colors.accent);

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-beige/70 px-5 py-4">
        <p className="text-[14px] text-charcoal">
          Starting from <span className="font-serif text-[18px] italic text-espresso">{template.name}</span>. Every change is optional.
        </p>
        <button type="button" onClick={() => update({ design: {} })} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-espresso hover:underline">
          <RotateCcw size={13} aria-hidden="true" /> Reset to the original design
        </button>
      </div>

      <Group title="Typography">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="label">Headings</p>
            <div className="grid grid-cols-2 gap-2">
              {HEADING_FONTS.map((f) => {
                const active = (d.headingFont ?? template.fonts.heading) === f;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set({ headingFont: f })}
                    className="rounded-[10px] border border-line bg-cream px-3 py-2.5 text-left text-[18px] leading-tight transition hover:border-espresso aria-pressed:border-espresso aria-pressed:bg-ivory"
                    style={{ fontFamily: FONT_STACKS[f] }}
                  >
                    {FONT_LABELS[f]}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="label">Body text</p>
            <div className="grid gap-2">
              {BODY_FONTS.map((f) => {
                const active = (d.bodyFont ?? template.fonts.body) === f;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set({ bodyFont: f })}
                    className="rounded-[10px] border border-line bg-cream px-3 py-2.5 text-left text-[14px] transition hover:border-espresso aria-pressed:border-espresso aria-pressed:bg-ivory"
                    style={{ fontFamily: FONT_STACKS[f] }}
                  >
                    {FONT_LABELS[f]} — Together with our families
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Group>

      <Group title="Colour">
        <p className="label">Palette</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={!d.palette || d.palette === "template"}
            onClick={() => set({ palette: "template", accent: undefined, background: undefined })}
            className="flex items-center gap-2 rounded-full border border-line px-3 py-2 text-[13px] transition hover:border-espresso aria-pressed:border-espresso aria-pressed:bg-ivory"
          >
            <span className="h-5 w-5 rounded-full border border-line" style={{ background: `linear-gradient(135deg, ${template.colors.background} 50%, ${template.colors.accent} 50%)` }} />
            Original
          </button>
          {Object.entries(PALETTE_PRESETS).map(([key, p]) => (
            <button
              key={key}
              type="button"
              aria-pressed={d.palette === key}
              onClick={() => set({ palette: key, accent: undefined, background: undefined })}
              className="flex items-center gap-2 rounded-full border border-line px-3 py-2 text-[13px] transition hover:border-espresso aria-pressed:border-espresso aria-pressed:bg-ivory"
            >
              <span className="h-5 w-5 rounded-full border border-line" style={{ background: `linear-gradient(135deg, ${p.colors.background} 50%, ${p.colors.accent} 50%)` }} />
              {p.label}
            </button>
          ))}
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="label">Accent</p>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set({ accent: c })}
                  aria-label={`Accent ${c}`}
                  aria-pressed={currentAccent?.toLowerCase() === c.toLowerCase()}
                  className="h-9 w-9 rounded-full ring-offset-2 ring-offset-cream transition aria-pressed:ring-2 aria-pressed:ring-espresso"
                  style={{ background: c }}
                />
              ))}
              <label className="relative h-9 w-9 cursor-pointer overflow-hidden rounded-full border border-dashed" style={{ borderColor: "var(--line-strong)" }} title="Custom colour">
                <span className="sr-only">Custom accent colour</span>
                <input type="color" value={currentAccent ?? "#B49A70"} onChange={(e) => set({ accent: e.target.value.toUpperCase() })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                <span className="grid h-full w-full place-items-center text-[16px] text-charcoal" aria-hidden="true">
                  +
                </span>
              </label>
            </div>
          </div>
          <div>
            <p className="label">Background</p>
            <div className="flex flex-wrap gap-2">
              {BACKGROUNDS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set({ background: c })}
                  aria-label={`Background ${c}`}
                  aria-pressed={d.background === c}
                  className="h-9 w-9 rounded-full border border-line ring-offset-2 ring-offset-cream transition aria-pressed:ring-2 aria-pressed:ring-espresso"
                  style={{ background: c }}
                />
              ))}
            </div>
            {d.background === "#2C2320" && (!d.palette || d.palette === "template") && template.colors.ink.toLowerCase() !== "#f1e6d2" && (
              <p className="mt-2 text-[12px] text-charcoal">For a dark background, choose the Evening Espresso palette so text stays readable.</p>
            )}
          </div>
        </div>
      </Group>

      <Group title="Decoration">
        <div className="grid gap-5">
          <div>
            <p className="label">Motif</p>
            <Chips name="Motif" options={ORNAMENT_OPTIONS} value={d.ornament ?? template.ornament} onChange={(v) => set({ ornament: v })} />
          </div>
          <div>
            <p className="label">Border</p>
            <Chips name="Border" options={BORDER_OPTIONS} value={d.border ?? template.border} onChange={(v) => set({ border: v })} />
          </div>
        </div>
      </Group>

      <Group title="Photographs & layout">
        <div className="grid gap-5">
          <div>
            <p className="label">Photo shape</p>
            <Chips name="Photo shape" options={SHAPE_OPTIONS} value={d.imageShape ?? template.layout.imageShape} onChange={(v) => set({ imageShape: v })} />
          </div>
          <div>
            <p className="label">Photo framing</p>
            <Chips name="Photo framing" options={FOCUS} value={d.imageFocus ?? "50% 35%"} onChange={(v) => set({ imageFocus: v })} />
          </div>
          <div>
            <p className="label">Spacing</p>
            <Chips
              name="Spacing"
              options={[
                ["airy", "Airy"],
                ["balanced", "Balanced"],
                ["compact", "Compact"],
              ]}
              value={d.density ?? "balanced"}
              onChange={(v) => set({ density: v })}
            />
          </div>
        </div>
      </Group>

      <SectionSwitches content={content} update={update} />
    </div>
  );
}
