import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { addressAt, searchPlaces, toPlace, venuesNear } from "@/lib/places";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Answers every request with these results and returns the addresses that were asked for. */
function answerWith(features: unknown[], status = 200): URL[] {
  const asked: URL[] = [];
  globalThis.fetch = async (input) => {
    asked.push(new URL(String(input)));
    return Response.json({ type: "FeatureCollection", features }, { status });
  };
  return asked;
}

const feature = (properties: Record<string, unknown>, coordinates = [73.68, 24.5754]) => ({ type: "Feature", geometry: { type: "Point", coordinates }, properties });
const HOTEL = feature({
  osm_type: "W", osm_id: 42, osm_key: "tourism", osm_value: "hotel", name: "Taj Lake Palace", street: "Pichola", city: "Udaipur", county: "Udaipur", state: "Rajasthan", postcode: "313001", country: "India", countrycode: "IN",
});

test("a hotel becomes a venue with its name kept apart from the address", () => {
  assert.deepEqual(toPlace(HOTEL), {
    id: "W42", title: "Taj Lake Palace", detail: "Pichola, Udaipur, Rajasthan 313001", name: "Taj Lake Palace", address: "Pichola, Udaipur, Rajasthan 313001", lat: 24.5754, lng: 73.68,
  });
});

test("a city is an address, not a venue name", () => {
  const city = toPlace(feature({ osm_type: "R", osm_id: 7, osm_key: "place", name: "Udaipur", county: "Udaipur", state: "Rajasthan", country: "India", countrycode: "IN" }));
  assert.equal(city?.name, "");
  assert.equal(city?.title, "Udaipur");
  assert.equal(city?.address, "Udaipur, Rajasthan");
  assert.equal(city?.detail, "Rajasthan");
});

test("the country is written only outside India", () => {
  const villa = toPlace(feature({ osm_key: "tourism", name: "Villa Balbianello", city: "Lenno", postcode: "22016", country: "Italy", countrycode: "IT" }));
  assert.equal(villa?.address, "Lenno, 22016, Italy");
});

test("results that make no sense are left out", async () => {
  answerWith([{ geometry: null }, feature({ osm_key: "building" }), HOTEL]);
  assert.deepEqual((await searchPlaces("taj")).map((place) => place.title), ["Taj Lake Palace"]);
});

test("a place that is on the map twice is listed once", async () => {
  answerWith([HOTEL, { ...HOTEL, properties: { ...HOTEL.properties, osm_id: 43 } }]);
  assert.equal((await searchPlaces("taj")).length, 1);
});

test("a search puts places near the person first, without their exact position", async () => {
  const [url] = await answered(() => searchPlaces("banquet hall", { lat: 18.520431, lng: 73.856744 }));
  assert.equal(url.pathname, "/api");
  assert.equal(url.searchParams.get("q"), "banquet hall");
  assert.deepEqual([url.searchParams.get("lat"), url.searchParams.get("lon")], ["18.52", "73.86"]);
});

test("a search without a position still favours India", async () => {
  const [url] = await answered(() => searchPlaces("taj lake palace"));
  assert.deepEqual([url.searchParams.get("lat"), url.searchParams.get("lon")], ["22.35", "78.67"]);
});

test("suggestions nearby are venues only", async () => {
  const asked = answerWith([HOTEL, feature({ osm_key: "amenity", city: "Pune" })]);
  assert.deepEqual((await venuesNear({ lat: 18.5204, lng: 73.8567 })).map((place) => place.name), ["Taj Lake Palace"]);
  assert.ok(asked[0].searchParams.getAll("osm_tag").includes("tourism:hotel"));
});

test("a tapped spot gets the exact position looked up, and no neighbour's house number or name", async () => {
  const asked = answerWith([feature({ osm_key: "shop", name: "Sharma Medical", housenumber: "12", street: "MG Road", city: "Pune", state: "Maharashtra", postcode: "411001", countrycode: "IN" })]);
  assert.equal(await addressAt({ lat: 18.520431, lng: 73.856744 }), "MG Road, Pune, Maharashtra 411001");
  assert.equal(asked[0].searchParams.get("lat"), "18.520431");
});

test("a spot in the middle of nowhere has no address", async () => {
  answerWith([]);
  assert.equal(await addressAt({ lat: 0, lng: 0 }), "");
});

test("a failing map service is an error, not an empty result", async () => {
  answerWith([], 503);
  await assert.rejects(searchPlaces("taj"), /503/);
});

test("a dropped connection is tried again", async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    if (calls < 3) throw new TypeError("fetch failed");
    return Response.json({ features: [HOTEL] });
  };
  assert.equal((await searchPlaces("taj")).length, 1);
  assert.equal(calls, 3);
});

test("a connection that keeps failing gives up, and a refusal is not repeated", async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    throw new TypeError("fetch failed");
  };
  await assert.rejects(searchPlaces("taj"));
  assert.equal(calls, 3);
  const asked = answerWith([], 429);
  await assert.rejects(searchPlaces("taj"), /429/);
  assert.equal(asked.length, 1);
});

async function answered(run: () => Promise<unknown>): Promise<URL[]> {
  const asked = answerWith([]);
  await run();
  return asked;
}
