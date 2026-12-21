"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  /** yyyy-mm-dd */
  date: string;
  /** HH:mm, optional start time of the main event */
  time?: string;
}

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  past: boolean;
}

const MS = { day: 86_400_000, hour: 3_600_000, minute: 60_000 };

/** Wedding dates are Indian Standard Time unless we learn otherwise. */
function targetOf(date: string, time?: string): number {
  const t = time && /^\d{2}:\d{2}$/.test(time) ? time : "00:00";
  return new Date(`${date}T${t}:00+05:30`).getTime();
}

function remaining(target: number, now: number): Remaining {
  const diff = target - now;
  if (Number.isNaN(diff) || diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, past: true };
  return {
    days: Math.floor(diff / MS.day),
    hours: Math.floor((diff % MS.day) / MS.hour),
    minutes: Math.floor((diff % MS.hour) / MS.minute),
    seconds: Math.floor((diff % MS.minute) / 1000),
    past: false,
  };
}

export default function Countdown({ date, time }: CountdownProps) {
  const target = targetOf(date, time);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const r = now === null ? null : remaining(target, now);

  if (r?.past) {
    return (
      <p className="text-center text-[clamp(18px,3vw,24px)]" style={{ fontFamily: "var(--f-heading)", color: "var(--c-ink)" }}>
        The celebration has begun. Thank you for being part of it.
      </p>
    );
  }

  const units: [string, number | undefined][] = [
    ["Days", r?.days],
    ["Hours", r?.hours],
    ["Minutes", r?.minutes],
    ["Seconds", r?.seconds],
  ];

  return (
    <div role="timer" aria-live="off" aria-label="Time until the celebration" className="mx-auto grid max-w-[520px] grid-cols-4">
      {units.map(([label, value], i) => (
        <div
          key={label}
          className="flex flex-col items-center px-1 py-2"
          style={{ borderLeft: i ? "1px solid color-mix(in srgb, var(--c-accent) 35%, transparent)" : undefined }}
        >
          <span
            className="tabular-nums"
            style={{ fontFamily: "var(--f-heading)", fontSize: "clamp(34px,8vw,56px)", lineHeight: 1, color: "var(--c-ink)" }}
          >
            {value === undefined ? "–" : String(value).padStart(2, "0")}
          </span>
          <span className="mt-2 text-[10px] uppercase tracking-[0.24em]" style={{ color: "var(--c-muted)", fontFamily: "var(--f-body)" }}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
