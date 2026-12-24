import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, limitOrNull } from "@/lib/api";
import { addressAt, searchPlaces, venuesNear } from "@/lib/places";
import { clientIp } from "@/lib/rate-limit";

const REQUESTS_PER_MINUTE = 60;

const point = { lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) };
const querySchema = z.discriminatedUnion("find", [
  z.object({ find: z.literal("search"), q: z.string().trim().min(3).max(120), lat: point.lat.optional(), lng: point.lng.optional() }),
  z.object({ find: z.literal("nearby"), ...point }),
  z.object({ find: z.literal("address"), ...point }),
]);

/** Place search for the venue map. Open to signed-out visitors, who can design before they sign in. */
export async function GET(req: NextRequest) {
  const limited = limitOrNull(`places:${clientIp(req)}`, REQUESTS_PER_MINUTE, 60 * 1000);
  if (limited) return limited;

  const parsed = querySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) return jsonError("Search for a place, or choose a spot on the map.", 422);
  const query = parsed.data;

  try {
    if (query.find === "address") return NextResponse.json({ address: await addressAt(query) });
    if (query.find === "nearby") return NextResponse.json({ places: await venuesNear(query) });
    const near = query.lat !== undefined && query.lng !== undefined ? { lat: query.lat, lng: query.lng } : undefined;
    return NextResponse.json({ places: await searchPlaces(query.q, near) });
  } catch (err: unknown) {
    console.error("[places]", err instanceof Error ? err.message : err);
    return jsonError("Map search isn't answering right now. You can still tap the map to place the pin.", 502);
  }
}
