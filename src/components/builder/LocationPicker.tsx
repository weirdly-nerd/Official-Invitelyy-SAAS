"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, LocateFixed, MapPin, Search } from "lucide-react";
import Dialog from "@/components/dashboard/Dialog";
import type { PickedVenue } from "@/lib/invite/builder";
import type { InvitationEvent, MapPoint } from "@/lib/invite/types";
import type { Place } from "@/lib/places";
import type { MapView } from "./PinMap";

const PinMap = dynamic(() => import("./PinMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center bg-beige">
      <Loader2 className="animate-spin text-charcoal" aria-label="Loading the map" />
    </div>
  ),
});

const INDIA_VIEW: MapView = { lat: 22.35, lng: 78.67, zoom: 4 };
const AREA_ZOOM = 13;
const VENUE_ZOOM = 16;
const SEARCH_DELAY_MS = 350;
const MIN_QUERY = 3;
const LOCATE_OPTIONS: PositionOptions = { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 };

const LOCATION_BLOCKED = "Location is turned off for this site, so we can't show places near you. Search for the venue instead, or allow location in your browser settings and press “Use my location”.";
const LOCATION_FAILED = "We couldn't work out where you are. Search for the venue instead, or try “Use my location” again.";

interface LocationPickerProps {
  event: InvitationEvent;
  onPick: (venue: PickedVenue, replaceDetails: boolean) => void;
  onClose: () => void;
}

type Search = { state: "idle" | "searching" | "done"; places: Place[] } | { state: "failed"; places: Place[]; message: string };
const NO_SEARCH: Search = { state: "idle", places: [] };

async function getPlaces<T>(params: Record<string, string | number>, signal?: AbortSignal): Promise<T> {
  const query = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]));
  const res = await fetch(`/api/places?${query}`, { signal });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error || "Map search isn't answering right now.");
  return data;
}

/** Lets the couple find their venue by searching, or by tapping a live map that opens where they are. */
export default function LocationPicker({ event, onPick, onClose }: LocationPickerProps) {
  const saved = event.pin;
  const [view, setView] = useState<MapView>(saved ? { ...saved, zoom: VENUE_ZOOM } : INDIA_VIEW);
  const [picked, setPicked] = useState<PickedVenue | null>(saved ? { ...saved, name: event.venueName, address: event.venueAddress } : null);
  const [isNaming, setIsNaming] = useState(false);
  const [me, setMe] = useState<MapPoint | null>(null);
  const [nearby, setNearby] = useState<Place[]>([]);
  const [isLocating, setIsLocating] = useState(!saved);
  const [locationNote, setLocationNote] = useState("");
  const [query, setQuery] = useState(saved ? "" : event.venueName);
  const [search, setSearch] = useState<Search>(NO_SEARCH);
  // Someone moving an existing pin has most likely changed venue; a first pin usually matches what they typed.
  const [replaceDetails, setReplaceDetails] = useState(Boolean(saved));
  const naming = useRef<AbortController | null>(null);
  const hasChosen = useRef(Boolean(saved));

  const choosePlace = useCallback((place: Place) => {
    naming.current?.abort();
    hasChosen.current = true;
    setIsNaming(false);
    setPicked({ lat: place.lat, lng: place.lng, name: place.name, address: place.address });
    setView({ lat: place.lat, lng: place.lng, zoom: place.name ? VENUE_ZOOM : AREA_ZOOM });
    setQuery("");
    setSearch(NO_SEARCH);
  }, []);

  const chooseSpot = useCallback(async (point: MapPoint) => {
    naming.current?.abort();
    const request = new AbortController();
    naming.current = request;
    hasChosen.current = true;
    setPicked({ ...point, name: "", address: "" });
    setIsNaming(true);
    try {
      const { address } = await getPlaces<{ address: string }>({ find: "address", ...point }, request.signal);
      if (!request.signal.aborted) setPicked({ ...point, name: "", address });
    } catch (err: unknown) {
      // The pin is still exact without an address, so this only means they type it themselves.
      if (!request.signal.aborted) console.warn("[map] no address for this spot", err);
    } finally {
      if (!request.signal.aborted) setIsNaming(false);
    }
  }, []);

  /** Asks the browser where the person is; the browser asks them for permission. */
  const locate = useCallback(
    (placePin: boolean) => {
      const failed = (note: string) => {
        setIsLocating(false);
        setLocationNote(note);
      };
      if (!navigator.geolocation) return void window.setTimeout(() => failed(LOCATION_FAILED), 0);
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          const here = { lat: Number(coords.latitude.toFixed(6)), lng: Number(coords.longitude.toFixed(6)) };
          setIsLocating(false);
          setLocationNote("");
          setMe(here);
          // Don't pull the map away from a venue they chose while we were still looking.
          if (placePin || !hasChosen.current) setView({ ...here, zoom: placePin ? VENUE_ZOOM : AREA_ZOOM });
          if (placePin) void chooseSpot(here);
          getPlaces<{ places: Place[] }>({ find: "nearby", ...here })
            .then(({ places }) => setNearby(places))
            .catch((err: unknown) => console.warn("[map] no nearby venues", err));
        },
        (error) => failed(error.code === error.PERMISSION_DENIED ? LOCATION_BLOCKED : LOCATION_FAILED),
        LOCATE_OPTIONS
      );
    },
    [chooseSpot]
  );

  // Ask for the location as the map opens, unless there is already a pin to show.
  const isFirstPin = !saved;
  useEffect(() => {
    if (isFirstPin) locate(false);
  }, [isFirstPin, locate]);

  useEffect(() => () => naming.current?.abort(), []);

  const text = query.trim();
  const near = me ?? saved;
  const nearLat = near?.lat;
  const nearLng = near?.lng;
  useEffect(() => {
    if (text.length < MIN_QUERY) return;
    const request = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearch((last) => ({ state: "searching", places: last.places }));
      try {
        const focus: Record<string, number> = nearLat !== undefined && nearLng !== undefined ? { lat: nearLat, lng: nearLng } : {};
        const { places } = await getPlaces<{ places: Place[] }>({ find: "search", q: text, ...focus }, request.signal);
        if (!request.signal.aborted) setSearch({ state: "done", places });
      } catch (err: unknown) {
        if (!request.signal.aborted) setSearch({ state: "failed", places: [], message: err instanceof Error ? err.message : "Search failed." });
      }
    }, SEARCH_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      request.abort();
    };
  }, [text, nearLat, nearLng]);

  const isSearching = text.length >= MIN_QUERY;
  const results = isSearching ? search.places : [];
  const written = [event.venueName, event.venueAddress].filter((part) => part.trim()).join(", ");
  const differs = (now: string, found = "") => Boolean(now.trim() && found && found !== now.trim());
  const canReplace = differs(event.venueName, picked?.name) || differs(event.venueAddress, picked?.address);

  return (
    <Dialog title="Choose the venue" onClose={onClose} wide>
      {/* grid-cols-1 lets the column shrink, so a long venue name is cut short instead of widening the dialog */}
      <div className="grid grid-cols-1 gap-4">
        <div>
          <form
            role="search"
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (results[0] && search.state === "done") choosePlace(results[0]);
            }}
          >
            <div className="relative min-w-0 flex-1">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/70" />
              <input
                type="search"
                className="field"
                style={{ paddingLeft: 38 }}
                value={query}
                maxLength={120}
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Search venue or area"
                aria-label="Search for the venue"
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (e.target.value.trim().length < MIN_QUERY) setSearch(NO_SEARCH);
                }}
              />
            </div>
            <button
              type="button"
              className="btn btn-outline shrink-0"
              style={{ minHeight: 46, paddingInline: 16 }}
              disabled={isLocating}
              aria-label="Use my location"
              onClick={() => {
                setIsLocating(true);
                locate(true);
              }}
            >
              {isLocating ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <LocateFixed size={16} aria-hidden="true" />}
              <span className="hidden sm:inline">Use my location</span>
            </button>
          </form>

          <div aria-live="polite" className="text-[13px] text-charcoal">
            {isLocating && !picked && <p className="mt-2">Finding where you are. If your browser asks, allow location to see places near you.</p>}
            {locationNote && <p className="mt-2 text-[#7F3F35]">{locationNote}</p>}
            {isSearching && search.state === "searching" && results.length === 0 && <p className="mt-2">Searching…</p>}
            {isSearching && search.state === "done" && results.length === 0 && (
              <p className="mt-2">Nothing found for “{text}”. Try the area or city, then tap the exact spot on the map.</p>
            )}
            {isSearching && search.state === "failed" && <p className="mt-2 text-[#7F3F35]">{search.message}</p>}
          </div>

          {results.length > 0 && (
            <ul aria-label="Search results" className="mt-2 max-h-[220px] overflow-y-auto rounded-[12px] border border-line bg-cream">
              {results.map((place, i) => (
                <li key={`${place.id}-${i}`} className="border-b border-line last:border-b-0">
                  <button type="button" onClick={() => choosePlace(place)} className="flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition hover:bg-beige">
                    <MapPin size={15} className="mt-1 shrink-0 text-gold" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block truncate text-[14.5px] font-medium">{place.title}</span>
                      {place.detail && <span className="block truncate text-[12.5px] text-charcoal">{place.detail}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {!isSearching && !picked && nearby.length > 0 && (
            <div className="mt-3">
              <p className="label">Near you</p>
              <ul className="flex flex-wrap gap-2">
                {nearby.map((place, i) => (
                  <li key={`${place.id}-${i}`}>
                    <button
                      type="button"
                      onClick={() => choosePlace(place)}
                      className="max-w-[240px] truncate rounded-full border border-line px-3 py-1.5 text-[12.5px] text-charcoal transition hover:border-espresso hover:text-espresso"
                    >
                      {place.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="h-[min(42vh,340px)] overflow-hidden rounded-[14px] border border-line">
          <PinMap view={view} pin={picked} me={me} places={isSearching ? results : nearby} onPin={chooseSpot} onPlace={choosePlace} />
        </div>

        <div aria-live="polite" className="min-h-[44px] text-[14px]">
          {!picked && <p className="text-charcoal">Tap the map to drop the pin on your venue. Drag the pin to adjust it.</p>}
          {picked && isNaming && <p className="text-charcoal">Finding the address…</p>}
          {picked && !isNaming && (
            <>
              {picked.name && <p className="font-semibold">{picked.name}</p>}
              <p className="text-charcoal">{picked.address || "We don't have an address for this spot. The pin is saved here, and you can type the address yourself."}</p>
            </>
          )}
        </div>

        {canReplace && !isNaming && (
          <label className="flex cursor-pointer items-start gap-3 rounded-[12px] border border-line bg-cream p-3.5 text-[13.5px]">
            <input type="checkbox" className="mt-1 accent-[#352B27]" checked={replaceDetails} onChange={(e) => setReplaceDetails(e.target.checked)} />
            <span>
              Also change the venue details on the invitation
              <span className="block text-[12.5px] text-charcoal">They now say “{written}”.</span>
            </span>
          </label>
        )}

        {/* Stays in reach on a phone, where the map fills most of the screen */}
        <div className="sticky bottom-0 -mx-6 -mb-6 flex justify-end gap-2 border-t border-line bg-ivory px-6 py-4">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn" disabled={!picked || isNaming} onClick={() => picked && onPick(picked, canReplace && replaceDetails)}>
            Use this location
          </button>
        </div>
      </div>
    </Dialog>
  );
}
