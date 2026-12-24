"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Copy, MapPin, Plus, Trash2 } from "lucide-react";
import type { InvitationContent, InvitationEvent } from "@/lib/invite/types";
import { EVENT_SUGGESTIONS, newEvent, newEventId, withPin } from "@/lib/invite/builder";
import { formatShortDate, formatTimeRange } from "@/lib/invite/resolve";
import ImageField from "./ImageField";
import LocationPicker from "./LocationPicker";

interface StepEventsProps {
  content: InvitationContent;
  update: (patch: Partial<InvitationContent>) => void;
  signedIn: boolean;
}

const MAX_EVENTS = 12;

export default function StepEvents({ content, update, signedIn }: StepEventsProps) {
  const events = content.events;
  const [openId, setOpenId] = useState<string | null>(events[0]?.id ?? null);
  const [mapFor, setMapFor] = useState<string | null>(null);
  const mapEvent = events.find((e) => e.id === mapFor);

  const setEvents = (next: InvitationEvent[]) => update({ events: next });
  const patch = (id: string, p: Partial<InvitationEvent>) => setEvents(events.map((e) => (e.id === id ? { ...e, ...p } : e)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= events.length) return;
    const next = [...events];
    [next[i], next[j]] = [next[j], next[i]];
    setEvents(next);
  };
  const add = (name = "") => {
    if (events.length >= MAX_EVENTS) return;
    const last = events[events.length - 1];
    const e = newEvent(name, last?.date ?? content.weddingDate);
    setEvents([...events, e]);
    setOpenId(e.id);
  };
  const duplicate = (ev: InvitationEvent) => {
    const copy = { ...ev, id: newEventId(), name: `${ev.name} (copy)` };
    const i = events.findIndex((e) => e.id === ev.id);
    setEvents([...events.slice(0, i + 1), copy, ...events.slice(i + 1)]);
    setOpenId(copy.id);
  };

  const unused = EVENT_SUGGESTIONS.filter((n) => !events.some((e) => e.name === n)).slice(0, 6);

  return (
    <div>
      <ol className="grid gap-3">
        {events.map((ev, i) => {
          const open = openId === ev.id;
          return (
            <li key={ev.id} className={`rounded-[14px] border bg-cream transition ${open ? "border-espresso/40 shadow-[var(--shadow-soft)]" : "border-line"}`}>
              <div className="flex items-center gap-2 p-3 pl-4">
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : ev.id)}
                  aria-expanded={open}
                  aria-controls={`event-${ev.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span className="font-serif text-[18px] text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-serif text-[21px] leading-tight">{ev.name || "Untitled event"}</span>
                    <span className="block truncate text-[12px] text-charcoal">
                      {[formatShortDate(ev.date), formatTimeRange(ev), ev.venueName].filter(Boolean).join(" · ") || "Add a date, time and venue"}
                    </span>
                  </span>
                  <ChevronDown size={16} className={`ml-auto shrink-0 text-charcoal transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                <div className="flex shrink-0 items-center">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid h-9 w-9 place-items-center rounded-full text-charcoal hover:bg-beige disabled:opacity-30" aria-label={`Move ${ev.name || "event"} up`}>
                    <ArrowUp size={15} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === events.length - 1} className="grid h-9 w-9 place-items-center rounded-full text-charcoal hover:bg-beige disabled:opacity-30" aria-label={`Move ${ev.name || "event"} down`}>
                    <ArrowDown size={15} />
                  </button>
                </div>
              </div>

              {open && (
                <div id={`event-${ev.id}`} className="grid gap-4 border-t border-line p-4 sm:grid-cols-2">
                  <label className="sm:col-span-2">
                    <span className="label">Event name</span>
                    <input className="field" value={ev.name} maxLength={80} list="event-names" placeholder="Sangeet" onChange={(e) => patch(ev.id, { name: e.target.value })} />
                  </label>
                  <label>
                    <span className="label">Date</span>
                    <input type="date" className="field" value={ev.date} onChange={(e) => patch(ev.id, { date: e.target.value })} />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label>
                      <span className="label">Starts</span>
                      <input type="time" className="field" value={ev.startTime} onChange={(e) => patch(ev.id, { startTime: e.target.value })} />
                    </label>
                    <label>
                      <span className="label">Ends</span>
                      <input type="time" className="field" value={ev.endTime ?? ""} onChange={(e) => patch(ev.id, { endTime: e.target.value })} />
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="label">Location</span>
                    <div className="flex flex-wrap items-center gap-3 rounded-[12px] border border-line bg-ivory p-3">
                      <button type="button" className={`btn btn-sm ${ev.pin ? "btn-outline" : ""}`} onClick={() => setMapFor(ev.id)}>
                        <MapPin size={14} aria-hidden="true" /> {ev.pin ? "Change on map" : "Choose on map"}
                      </button>
                      <p className="min-w-0 flex-1 basis-[200px] text-[12.5px] text-charcoal">
                        {ev.pin ? "Pinned. Guests get directions to this exact spot." : "Search for the venue or tap it on the map, and we'll fill in the address."}
                      </p>
                      {ev.pin && (
                        <button type="button" className="text-[12.5px] text-charcoal underline underline-offset-4 hover:text-espresso" onClick={() => patch(ev.id, { pin: undefined })}>
                          Remove pin
                        </button>
                      )}
                    </div>
                  </div>
                  <label className={ev.pin ? "sm:col-span-2" : ""}>
                    <span className="label">Venue name</span>
                    <input className="field" value={ev.venueName} maxLength={120} placeholder="Taj Lake Palace" onChange={(e) => patch(ev.id, { venueName: e.target.value })} />
                  </label>
                  {!ev.pin && (
                    <label>
                      <span className="label">Or paste a Google Maps link (optional)</span>
                      <input
                        className="field"
                        type="url"
                        inputMode="url"
                        value={ev.mapUrl ?? ""}
                        maxLength={600}
                        placeholder="https://maps.app.goo.gl/…"
                        onChange={(e) => patch(ev.id, { mapUrl: e.target.value })}
                      />
                    </label>
                  )}
                  <label className="sm:col-span-2">
                    <span className="label">Venue address</span>
                    <input className="field" value={ev.venueAddress} maxLength={300} placeholder="Pichola Lake, Udaipur, Rajasthan 313001" onChange={(e) => patch(ev.id, { venueAddress: e.target.value })} />
                    {!ev.pin && <span className="mt-1.5 block text-[12px] text-charcoal/75">Guests get directions to this address unless you choose the spot on the map.</span>}
                  </label>
                  <label className="sm:col-span-2">
                    <span className="label">Description</span>
                    <textarea className="field" value={ev.description ?? ""} maxLength={600} placeholder="Dress code, timings, anything guests should know." onChange={(e) => patch(ev.id, { description: e.target.value })} />
                  </label>
                  <div className="sm:col-span-2">
                    <ImageField label="Event photograph (optional)" value={ev.photo} onChange={(photo) => patch(ev.id, { photo })} signedIn={signedIn} aspect="4 / 3" />
                  </div>
                  <div className="flex flex-wrap gap-2 sm:col-span-2">
                    <button type="button" onClick={() => duplicate(ev)} className="btn btn-outline btn-sm" disabled={events.length >= MAX_EVENTS}>
                      <Copy size={13} aria-hidden="true" /> Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => setEvents(events.filter((e) => e.id !== ev.id))}
                      className="btn btn-sm"
                      style={{ background: "transparent", color: "#9A4A3F", borderColor: "#9A4A3F55" }}
                    >
                      <Trash2 size={13} aria-hidden="true" /> Remove event
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {mapEvent && (
        <LocationPicker
          event={mapEvent}
          onClose={() => setMapFor(null)}
          onPick={(venue, replaceDetails) => {
            patch(mapEvent.id, withPin(mapEvent, venue, replaceDetails));
            setMapFor(null);
          }}
        />
      )}

      <datalist id="event-names">
        {EVENT_SUGGESTIONS.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      {events.length < MAX_EVENTS ? (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => add()} className="btn btn-sm">
            <Plus size={14} aria-hidden="true" /> Add an event
          </button>
          {unused.map((n) => (
            <button key={n} type="button" onClick={() => add(n)} className="rounded-full border border-line px-3 py-1.5 text-[12.5px] text-charcoal transition hover:border-espresso hover:text-espresso">
              + {n}
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-5 text-[13px] text-charcoal">You&apos;ve added the maximum of {MAX_EVENTS} events.</p>
      )}
    </div>
  );
}
