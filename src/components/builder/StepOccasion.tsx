"use client";

import { CalendarHeart, Gem, GlassWater, HeartHandshake, PartyPopper, Send, type LucideIcon } from "lucide-react";
import { OCCASION_LABELS, type Occasion } from "@/lib/invite/types";

const OPTIONS: { value: Occasion; icon: LucideIcon; note: string }[] = [
  { value: "wedding", icon: HeartHandshake, note: "Every ceremony, from haldi to vidaai" },
  { value: "engagement", icon: Gem, note: "Rings, families and a first toast" },
  { value: "save-the-date", icon: Send, note: "A first hello before the invitation" },
  { value: "reception", icon: GlassWater, note: "Dinner, toasts and a dance floor" },
  { value: "anniversary", icon: CalendarHeart, note: "Years together, celebrated" },
  { value: "celebration", icon: PartyPopper, note: "Any other gathering worth dressing up for" },
];

interface StepOccasionProps {
  value: Occasion;
  onChange: (o: Occasion) => void;
}

export default function StepOccasion({ value, onChange }: StepOccasionProps) {
  return (
    <fieldset>
      <legend className="sr-only">Choose an occasion</legend>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {OPTIONS.map(({ value: v, icon: Icon, note }) => (
          <label
            key={v}
            className="group relative flex cursor-pointer flex-col gap-4 rounded-[16px] border border-line bg-cream p-6 transition hover:-translate-y-0.5 hover:border-espresso has-[:checked]:border-espresso has-[:checked]:bg-ivory has-[:checked]:shadow-[var(--shadow-soft)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold"
          >
            <input type="radio" name="occasion" value={v} checked={value === v} onChange={() => onChange(v)} className="sr-only" />
            <span className="grid h-11 w-11 place-items-center rounded-full bg-beige text-espresso transition group-has-[:checked]:bg-espresso group-has-[:checked]:text-ivory">
              <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <span>
              <span className="display block text-[26px]">{OCCASION_LABELS[v]}</span>
              <span className="mt-1 block text-[13.5px] text-charcoal">{note}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
