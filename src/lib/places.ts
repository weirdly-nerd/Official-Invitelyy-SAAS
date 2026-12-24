import { z } from "zod";
import type { MapPoint } from "./invite/types";

/**
 * Finds places for the venue map with Photon, an open search over
 * OpenStreetMap data that needs no key. Set GEOCODER_URL to use your own
 * Photon server; the public one is shared and slows down heavy users.
 */

export interface Place extends MapPoint {
  id: string;
  /** First line of a search result */
  title: string;
  /** Second line of a search result */
  detail: string;
  /** Set only for somewhere that could be a venue, not for a street or a city */
  name: string;
  address: string;
}

const DEFAULT_GEOCODER = "https://photon.komoot.io";
/** An answer usually takes under a second, so give up early on a stuck connection and try a new one. */
const ATTEMPT_TIMEOUT_MS = 2500;
const ATTEMPTS = 3;
const CACHE_SECONDS = 24 * 60 * 60;
const MAX_RESULTS = 6;
const NEARBY_RADIUS_KM = 10;
const NEARBY_TAGS = ["amenity:events_venue", "amenity:community_centre", "tourism:hotel", "leisure:resort"];
/** Used until we know where the person is, so that Indian places come first. */
const INDIA = { lat: 22.35, lng: 78.67, zoom: 5 };
const CITY_ZOOM = 10;
/** OpenStreetMap kinds that are areas or roads rather than somewhere to hold a wedding. */
const AREA_KINDS = new Set(["place", "boundary", "highway", "landuse", "natural", "waterway", "railway"]);

const featureSchema = z.object({
  geometry: z.object({ coordinates: z.tuple([z.number(), z.number()]) }),
  properties: z.object({
    osm_type: z.string().optional(),
    osm_id: z.number().optional(),
    osm_key: z.string().optional(),
    name: z.string().optional(),
    housenumber: z.string().optional(),
    street: z.string().optional(),
    locality: z.string().optional(),
    district: z.string().optional(),
    city: z.string().optional(),
    county: z.string().optional(),
    state: z.string().optional(),
    postcode: z.string().optional(),
    country: z.string().optional(),
    countrycode: z.string().optional(),
  }),
});
const responseSchema = z.object({ features: z.array(z.unknown()) });

type Properties = z.infer<typeof featureSchema>["properties"];

/** Joins the parts of an address, leaving out blanks and repeats ("Pune, Pune"). */
function joinParts(parts: (string | undefined)[]): string {
  const seen = new Set<string>();
  return parts
    .map((part) => part?.trim() ?? "")
    .filter((part) => {
      const key = part.toLowerCase();
      if (!part || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join(", ");
}

function addressParts(p: Properties, withHouseNumber: boolean): (string | undefined)[] {
  const street = withHouseNumber && p.street && p.housenumber ? `${p.housenumber} ${p.street}` : p.street;
  return [
    street,
    p.locality,
    p.district,
    p.city ?? p.county,
    [p.state, p.postcode].filter(Boolean).join(" "),
    p.countrycode === "IN" ? undefined : p.country,
  ];
}

/** One Photon result as a place, or null when it has nothing to show. */
export function toPlace(feature: unknown): Place | null {
  const parsed = featureSchema.safeParse(feature);
  if (!parsed.success) return null;
  const { geometry, properties: p } = parsed.data;
  const [lng, lat] = geometry.coordinates;
  const isArea = AREA_KINDS.has(p.osm_key ?? "");
  const name = isArea ? "" : (p.name ?? "");
  const address = joinParts([isArea ? p.name : undefined, ...addressParts(p, true)]);
  const [firstLine, ...rest] = address.split(", ");
  const title = p.name || firstLine;
  if (!title) return null;
  return {
    id: `${p.osm_type ?? ""}${p.osm_id ?? `${lat},${lng}`}`,
    title,
    detail: name ? address : rest.join(", "),
    name,
    address,
    lat,
    lng,
  };
}

/** Tries again when the connection fails. An answer, even a refusal, is final. */
async function fetchPatiently(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await fetch(url, { next: { revalidate: CACHE_SECONDS }, signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS) });
    } catch (err: unknown) {
      if (attempt === ATTEMPTS) throw err;
    }
  }
}

async function ask(path: string, params: [string, string | number][]): Promise<unknown[]> {
  const base = (process.env.GEOCODER_URL || DEFAULT_GEOCODER).replace(/\/+$/, "");
  const query = new URLSearchParams([...params.map(([key, value]): [string, string] => [key, String(value)]), ["lang", "en"]]);
  const res = await fetchPatiently(`${base}${path}?${query}`);
  if (!res.ok) throw new Error(`Map search answered ${res.status}`);
  return responseSchema.parse(await res.json()).features;
}

/** OpenStreetMap often holds a place twice, as a point and as an outline; one line each is enough. */
function toPlaces(features: unknown[]): Place[] {
  const places = features.map(toPlace).filter((place) => place !== null);
  const isSame = (a: Place, b: Place) => a.title === b.title && a.address === b.address;
  return places.filter((place, i) => places.findIndex((other) => isSame(place, other)) === i);
}

/** About 1 km: close enough to put nearby places first without passing on someone's exact position. */
const roughly = (degrees: number): number => Math.round(degrees * 100) / 100;

export async function searchPlaces(text: string, near?: MapPoint): Promise<Place[]> {
  const focus = near ? { lat: roughly(near.lat), lng: roughly(near.lng), zoom: CITY_ZOOM } : INDIA;
  return toPlaces(await ask("/api", [["q", text], ["lat", focus.lat], ["lon", focus.lng], ["zoom", focus.zoom], ["limit", MAX_RESULTS]]));
}

/** Hotels, halls and resorts around a point. */
export async function venuesNear(point: MapPoint): Promise<Place[]> {
  const features = await ask("/reverse", [
    ["lat", roughly(point.lat)],
    ["lon", roughly(point.lng)],
    ["radius", NEARBY_RADIUS_KM],
    ["limit", MAX_RESULTS],
    ...NEARBY_TAGS.map((tag): [string, string] => ["osm_tag", tag]),
  ]);
  return toPlaces(features).filter((place) => place.name);
}

/**
 * The address of a spot on the map, or "" when nothing is known there. It
 * leaves out the house number, which belongs to the closest building and
 * might not be the venue's.
 */
export async function addressAt(point: MapPoint): Promise<string> {
  const [nearest] = await ask("/reverse", [["lat", point.lat], ["lon", point.lng], ["limit", 1]]);
  const parsed = featureSchema.safeParse(nearest);
  if (!parsed.success) return "";
  const { properties: p } = parsed.data;
  const isArea = AREA_KINDS.has(p.osm_key ?? "");
  return joinParts([isArea ? p.name : undefined, ...addressParts(p, false)]);
}
