import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { newEvent, withPin } from "@/lib/invite/builder";
import { interactiveConfig } from "@/lib/invite/interactive-config";
import { directionsUrl, hasVenue, mapEmbedUrl, mapSearchUrl } from "@/lib/invite/resolve";
import { SAMPLE_CONTENT } from "@/lib/invite/sample";
import { contentSchema, eventSchema } from "@/lib/invite/schema";
import type { InvitationEvent } from "@/lib/invite/types";

const kit = createRequire(import.meta.url)("../public/interactive/shared/invite-core.js");
const PIN = { lat: 24.5754, lng: 73.68 };
const FOUND = { ...PIN, name: "Taj Lake Palace", address: "Pichola, Udaipur, Rajasthan 313001" };
const event = (changes: Partial<InvitationEvent> = {}): InvitationEvent => ({ ...newEvent("Wedding", "2027-02-13"), ...changes });

test("a pin decides where every map link leads", () => {
  const pinned = event({ venueName: "Lake Palace", venueAddress: "Udaipur", pin: PIN });
  assert.equal(directionsUrl(pinned), "https://www.google.com/maps/dir/?api=1&destination=24.5754%2C73.68");
  assert.equal(mapSearchUrl(pinned), "https://www.google.com/maps/search/?api=1&query=24.5754%2C73.68");
  assert.equal(mapEmbedUrl(pinned), "https://maps.google.com/maps?q=24.5754%2C73.68&z=15&output=embed");
});

test("without a pin the links are what they were", () => {
  const written = event({ venueName: "Lake Palace", venueAddress: "Udaipur" });
  assert.equal(directionsUrl(written), "https://www.google.com/maps/dir/?api=1&destination=Lake%20Palace%2C%20Udaipur");
  assert.equal(mapSearchUrl({ ...written, mapUrl: "https://maps.app.goo.gl/abc" }), "https://maps.app.goo.gl/abc");
  assert.equal(mapEmbedUrl(written), "https://maps.google.com/maps?q=Lake%20Palace%2C%20Udaipur&z=15&output=embed");
});

test("a pin alone is enough to show the venue", () => {
  assert.equal(hasVenue(event()), false);
  assert.equal(hasVenue(event({ pin: PIN })), true);
});

test("choosing on the map fills in empty details and replaces a pasted link", () => {
  const next = withPin(event({ mapUrl: "https://maps.app.goo.gl/old" }), FOUND, false);
  assert.deepEqual([next.venueName, next.venueAddress, next.mapUrl, next.pin], [FOUND.name, FOUND.address, "", PIN]);
});

test("choosing on the map keeps what the couple wrote unless they ask", () => {
  const written = event({ venueName: "Our farmhouse", venueAddress: "Gate 2, Mulshi" });
  assert.equal(withPin(written, FOUND, false).venueName, "Our farmhouse");
  assert.equal(withPin(written, FOUND, false).venueAddress, "Gate 2, Mulshi");
  assert.equal(withPin(written, FOUND, true).venueName, FOUND.name);
  assert.equal(withPin(written, { ...PIN, name: "", address: "" }, true).venueAddress, "Gate 2, Mulshi");
});

test("a pin survives saving, and older invitations without one stay valid", () => {
  const saved = contentSchema.parse({ ...SAMPLE_CONTENT, events: [event({ pin: PIN })] });
  assert.deepEqual(saved.events[0].pin, PIN);
  assert.equal(eventSchema.parse(event()).pin, undefined);
  assert.equal(eventSchema.safeParse(event({ pin: { lat: 91, lng: 0 } })).success, false);
});

test("an invitation saved without design choices is still readable", () => {
  assert.deepEqual(contentSchema.parse({ ...SAMPLE_CONTENT, design: undefined }).design, {});
});

test("interactive designs lead guests to the pin", () => {
  const config = interactiveConfig({ ...SAMPLE_CONTENT, events: [event({ pin: PIN })] }, { preview: false, slug: "a-and-b" });
  assert.deepEqual(kit.validateConfig(config), []);
  assert.equal(kit.mapUrl(config?.events[0]), "https://www.google.com/maps/search/?api=1&query=24.5754%2C73.68");
});
