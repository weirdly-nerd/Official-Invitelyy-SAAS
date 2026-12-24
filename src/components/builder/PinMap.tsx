"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useEffectEvent, useRef } from "react";
import type { MapPoint } from "@/lib/invite/types";
import type { Place } from "@/lib/places";

export interface MapView extends MapPoint {
  zoom: number;
}

interface PinMapProps {
  /** Pass a new object to move the map there */
  view: MapView;
  pin: MapPoint | null;
  /** Where the person is, when they shared it */
  me: MapPoint | null;
  /** Suggestions to mark on the map */
  places: Place[];
  onPin: (point: MapPoint) => void;
  onPlace: (place: Place) => void;
}

const MAX_ZOOM = 19;
/** A little longer than Leaflet's own 250 ms */
const ZOOM_ANIMATION_MS = 400;
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

const PIN_ICON = L.divIcon({
  className: "",
  iconSize: [34, 44],
  iconAnchor: [17, 43],
  html: '<svg viewBox="0 0 34 44" width="34" height="44" aria-hidden="true" style="filter:drop-shadow(0 3px 4px rgba(53,43,39,.45))"><path d="M17 1C8.2 1 1 8.1 1 16.9 1 28.6 17 43 17 43s16-14.4 16-26.1C33 8.1 25.8 1 17 1Z" fill="#352b27" stroke="#fffefa" stroke-width="2"/><circle cx="17" cy="17" r="5.5" fill="#e9ddc9"/></svg>',
});

/** Leaflet reads strings as HTML, and anyone can edit the names on OpenStreetMap. */
function textLabel(text: string): HTMLElement {
  const label = document.createElement("span");
  label.textContent = text;
  return label;
}

/** A map you can drag, zoom and tap to place a pin. Loaded in the browser only: Leaflet needs `window`. */
export default function PinMap({ view, pin, me, places, onPin, onPlace }: PinMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const movePin = useEffectEvent((at: L.LatLng) => {
    const { lat, lng } = at.wrap();
    onPin({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
  });
  const choosePlace = useEffectEvent(onPlace);
  const firstView = useEffectEvent(() => view);

  useEffect(() => {
    if (!box.current) return;
    const start = firstView();
    const holder = document.createElement("div");
    holder.className = "h-full w-full";
    box.current.append(holder);
    const created = L.map(holder, { center: [start.lat, start.lng], zoom: start.zoom, worldCopyJump: true });
    created.attributionControl.setPrefix(false);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: MAX_ZOOM, attribution: ATTRIBUTION }).addTo(created);
    created.on("click", (e) => movePin(e.latlng));
    const resized = new ResizeObserver(() => created.invalidateSize());
    resized.observe(holder);
    map.current = created;
    return () => {
      resized.disconnect();
      holder.remove();
      map.current = null;
      // A zoom that is still running looks for its map when it ends, so take the map apart after that.
      window.setTimeout(() => created.remove(), ZOOM_ANIMATION_MS);
    };
  }, []);

  useEffect(() => {
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.current?.setView([view.lat, view.lng], view.zoom, { animate });
  }, [view]);

  // Only a new position redraws the pin: the address arriving must not interrupt a drag.
  const pinLat = pin?.lat;
  const pinLng = pin?.lng;
  useEffect(() => {
    if (!map.current || pinLat === undefined || pinLng === undefined) return;
    const marker = L.marker([pinLat, pinLng], { icon: PIN_ICON, draggable: true, autoPan: true, alt: "Venue", zIndexOffset: 1000 }).addTo(map.current);
    marker.on("dragend", () => movePin(marker.getLatLng()));
    return () => {
      marker.remove();
    };
  }, [pinLat, pinLng]);

  useEffect(() => {
    if (!map.current || !me) return;
    const dot = L.circleMarker([me.lat, me.lng], { radius: 8, color: "#fffefa", weight: 3, fillColor: "#2f6fde", fillOpacity: 1 })
      .bindTooltip("You are here")
      .addTo(map.current);
    return () => {
      dot.remove();
    };
  }, [me]);

  useEffect(() => {
    if (!map.current) return;
    const markers = L.layerGroup(
      places.map((place) =>
        L.circleMarker([place.lat, place.lng], { radius: 7, color: "#fffefa", weight: 2, fillColor: "#b49a70", fillOpacity: 1, bubblingMouseEvents: false })
          .bindTooltip(textLabel(place.title))
          .on("click", () => choosePlace(place))
      )
    ).addTo(map.current);
    return () => {
      markers.remove();
    };
  }, [places]);

  // `isolate` keeps Leaflet's own layers from covering the rest of the dialog.
  return <div ref={box} role="application" aria-label="Map. Tap to place the pin, drag to look around." className="isolate h-full w-full bg-beige" />;
}
