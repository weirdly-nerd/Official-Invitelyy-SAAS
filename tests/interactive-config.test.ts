import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { blankContent, withPreviewFallbacks } from "@/lib/invite/builder";
import { interactiveConfig, interactivePage, toDraft } from "@/lib/invite/interactive-config";
import { SAMPLE_CONTENT } from "@/lib/invite/sample";
import { rsvpSchema } from "@/lib/invite/schema";
import type { InvitationContent, InvitationEvent } from "@/lib/invite/types";

const kit = createRequire(import.meta.url)("../public/interactive/shared/invite-core.js");
const PAGE = { shareUrl: "https://invitelyy.com/invite/riya-and-aryan", slug: "riya-and-aryan", preview: false };

const event = (changes: Partial<InvitationEvent> = {}): InvitationEvent => ({
  id: "e1", name: "Wedding", date: "2027-02-13", startTime: "17:00", endTime: "20:00", venueName: "Lake Palace", venueAddress: "Udaipur", ...changes,
});
const content = (changes: Partial<InvitationContent> = {}): InvitationContent => ({ ...SAMPLE_CONTENT, ...changes });
const configOf = (changes: Partial<InvitationContent> = {}, page = PAGE) => {
  const config = interactiveConfig(content(changes), page);
  assert.ok(config);
  return config;
};

test("the sample invitation becomes a config the design accepts", () => {
  const config = configOf();
  assert.deepEqual(kit.validateConfig(config), []);
  assert.equal(config.couple.first, "Riya");
  assert.equal(config.events.length, SAMPLE_CONTENT.events.length);
  assert.deepEqual(kit.decodeDraft(toDraft(config)), JSON.parse(JSON.stringify(config)));
});

test("names in another script survive the trip through the address", () => {
  const config = configOf({ partnerOneLocal: "रिया", partnerTwoLocal: "ஆர்யன்", story: "It’s a “story” 💛" });
  assert.equal(config.couple.firstLocal, "रिया");
  assert.equal(kit.decodeDraft(toDraft(config)).story, "It’s a “story” 💛");
  assert.match(toDraft(config), /^[A-Za-z0-9_-]+$/);
});

test("names in another script are used only once both are filled in", () => {
  const { couple } = configOf({ partnerOneLocal: "रिया", partnerTwoLocal: " " });
  assert.deepEqual([couple.firstLocal, couple.secondLocal], ["", ""]);
});

test("event times are Indian time, and lengths come from the end time", () => {
  const [wedding, party] = configOf({ events: [event(), event({ id: "e2", name: "Party", startTime: "20:30", endTime: "01:00" })] }).events;
  assert.equal(wedding.start, "2027-02-13T17:00:00+05:30");
  assert.equal(wedding.durationHours, 3);
  assert.equal(party.durationHours, 4.5);
});

test("an event without a time or date uses the main date and says nothing about the time", () => {
  const [haldi] = configOf({ weddingDate: "2027-02-13", events: [event({ name: "Haldi", date: "", startTime: "", endTime: "" })] }).events;
  assert.equal(haldi.start, "2027-02-13T00:00:00+05:30");
  assert.equal(haldi.timeTba, true);
  assert.equal(haldi.durationHours, undefined);
});

test("the countdown runs to the ceremony on the main date", () => {
  const events = [
    event({ id: "civil", name: "Court wedding", date: "2027-02-01" }),
    event({ id: "wedding", name: "Wedding Ceremony" }),
    event({ id: "reception", name: "Reception", startTime: "20:30" }),
  ];
  const mains = configOf({ weddingDate: "2027-02-13", events }).events.filter((item) => item.isMain);
  assert.deepEqual(mains.map((item) => item.id), ["wedding"]);
});

test("events that are not named yet are left out, and there is always at least one", () => {
  assert.deepEqual(configOf({ events: [event({ name: "  " }), event({ id: "e2" })] }).events.map((item) => item.id), ["e2"]);
  const [only] = configOf({ occasion: "engagement", events: [] }).events;
  assert.deepEqual([only.name, only.start, only.isMain], ["Engagement", "2027-02-13T00:00:00+05:30", true]);
});

test("switched-off sections stay hidden", () => {
  assert.deepEqual(configOf().hide, []);
  assert.deepEqual(configOf({ showCountdown: false, showMap: false, showRsvp: false }).hide, ["countdown", "map", "reply"]);
});

test("photos keep their order without repeats, and the gallery switch only affects the gallery", () => {
  const photos = { couplePhoto: "/image/a.webp", gallery: ["/image/b.webp", "/image/a.webp"], events: [event({ photo: "/image/c.webp" })] };
  assert.deepEqual(configOf(photos).photos, ["/image/a.webp", "/image/b.webp", "/image/c.webp"]);
  assert.deepEqual(configOf({ ...photos, showGallery: false }).photos, ["/image/a.webp", "/image/c.webp"]);
});

test("families show the couple's own words once", () => {
  const { families } = configOf({ partnerOneFamily: "Daughter of Neha & Sanjay Mehta", partnerTwoFamily: "" });
  assert.deepEqual(families.map((family) => [family.name, kit.familyLine(family)]), [["Riya", "Daughter of Neha & Sanjay Mehta"]]);
});

test("replies go to the invitation's own address, and never from a preview", () => {
  assert.equal(kit.replyEndpoint(configOf().rsvp), "/api/public/invite/riya-and-aryan/rsvp");
  assert.equal(kit.replyEndpoint(configOf({}, { ...PAGE, preview: true }).rsvp), "");
  assert.equal(configOf().rsvp.deadline, "23 January");
});

test("what the reply form sends is accepted by the reply API", () => {
  const reply = { name: "Asha", attending: true, count: "3", events: ["Haldi", "Wedding"], note: "No nuts. ".repeat(40), contact: "98000 00000", website: "" };
  for (const attending of [true, false]) {
    const result = rsvpSchema.safeParse(kit.replyPayload({ ...reply, attending }));
    assert.ok(result.success, JSON.stringify(result.error?.issues));
    assert.equal(result.data.attending, attending ? "yes" : "no");
  }
});

test("a new invitation can be previewed before anything is typed", () => {
  const fresh = withPreviewFallbacks(blankContent("kasavu"));
  const config = interactiveConfig(fresh, { ...PAGE, preview: true });
  assert.ok(config);
  assert.deepEqual(kit.validateConfig(config), []);
});

test("without any date there is nothing to count down to, so there is no config", () => {
  assert.equal(interactiveConfig(content({ weddingDate: "", events: [event({ date: "" })] }), PAGE), null);
  assert.equal(interactiveConfig(content({ weddingDate: "2027-02-31", events: [] }), PAGE), null);
});

test("the page address carries the details and the guest's own link", () => {
  const url = interactivePage("noor", { draft: "abc", from: "#guest=Sharma+family&events=e1,e2&skip=1&draft=evil" });
  assert.equal(url, "/interactive/templates/noor/index.html#guest=Sharma+family&events=e1%2Ce2&draft=abc");
  assert.equal(interactivePage("noor", { draft: "abc", skip: true }), "/interactive/templates/noor/index.html#skip=1&draft=abc");
  assert.equal(interactivePage("noor", {}), "/interactive/templates/noor/index.html#preview=1");
  assert.deepEqual(kit.parseHash(url.slice(url.indexOf("#"))), { guest: "Sharma family", events: ["e1", "e2"], skip: false, preview: false, draft: "abc" });
});
