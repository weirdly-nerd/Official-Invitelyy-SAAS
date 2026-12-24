import { mapSearchUrl, primaryEvent } from "./resolve";
import { OCCASION_LABELS, type InteractiveId, type InvitationContent, type InvitationEvent } from "./types";

/**
 * Turns an invitation into the details an interactive design reads.
 * The designs live in public/interactive; shared/invite-core.js checks and
 * uses this shape, and tests/interactive-config.test.ts runs both together.
 */

const INDIA_OFFSET = "+05:30";
const REPLY_NOTICE_DAYS = 21;
const MINUTES_IN_HOUR = 60;
const HOURS_IN_DAY = 24;

export interface InteractiveEvent {
  id: string;
  name: string;
  /** ISO time with offset; midnight when the time is not known yet */
  start: string;
  timeTba?: boolean;
  durationHours?: number;
  venue: string;
  address: string;
  map: string;
  note: string;
  isMain?: boolean;
}

export interface InteractiveConfig {
  couple: { first: string; second: string; firstLocal: string; secondLocal: string; hashtag: string };
  families: { name: string; parents: string }[];
  greeting: string;
  story: string;
  closing: string;
  photos: string[];
  events: InteractiveEvent[];
  rsvp: { deadline: string; endpoint: string };
  hide: string[];
  host: { name: string; homeUrl: string; shareUrl: string; preview: boolean };
}

export interface InteractivePage {
  homeUrl?: string;
  shareUrl?: string;
  /** Published slug: replies are sent to this invitation */
  slug?: string;
  preview: boolean;
}

function isRealDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const date = new Date(`${iso}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso);
}

function minutesOf(time = ""): number | undefined {
  const [, hours, minutes] = /^(\d{2}):(\d{2})$/.exec(time) ?? [];
  const isRealTime = Number(hours) < HOURS_IN_DAY && Number(minutes) < MINUTES_IN_HOUR;
  return isRealTime ? Number(hours) * MINUTES_IN_HOUR + Number(minutes) : undefined;
}

/** An end earlier than the start means the event runs past midnight. */
function hoursBetween(startTime: string, endTime?: string): number | undefined {
  const start = minutesOf(startTime);
  const end = minutesOf(endTime);
  if (start === undefined || end === undefined || start === end) return undefined;
  const day = HOURS_IN_DAY * MINUTES_IN_HOUR;
  return ((end - start + day) % day) / MINUTES_IN_HOUR;
}

const startOf = (date: string, time: string): string => `${date}T${time}:00${INDIA_OFFSET}`;

function toEvent(event: InvitationEvent, date: string, isMain: boolean): InteractiveEvent {
  const hasTime = minutesOf(event.startTime) !== undefined;
  return {
    id: event.id,
    name: event.name.trim(),
    start: startOf(date, hasTime ? event.startTime : "00:00"),
    ...(hasTime ? {} : { timeTba: true }),
    durationHours: hoursBetween(event.startTime, event.endTime),
    venue: event.venueName,
    address: event.venueAddress,
    map: event.venueName || event.venueAddress || event.mapUrl ? mapSearchUrl(event) : "",
    note: event.description ?? "",
    ...(isMain ? { isMain: true } : {}),
  };
}

function toEvents(content: InvitationContent): InteractiveEvent[] {
  const { weddingDate } = content;
  const dated = content.events
    .filter((event) => event.name.trim())
    .map((event) => ({ event, date: event.date || weddingDate }))
    .filter(({ date }) => isRealDate(date));
  const onTheDay = dated.filter(({ date }) => date === weddingDate);
  const main = primaryEvent((onTheDay.length > 0 ? onTheDay : dated).map(({ event }) => event));
  if (main) return dated.map(({ event, date }) => toEvent(event, date, event === main));
  if (!isRealDate(weddingDate)) return [];
  return [{ id: "main", name: OCCASION_LABELS[content.occasion], start: startOf(weddingDate, "00:00"), timeTba: true, venue: "", address: "", map: "", note: "", isMain: true }];
}

/** One name without the other would look like a mistake, so it is both or neither. */
function localNames(content: InvitationContent): { firstLocal: string; secondLocal: string } {
  const firstLocal = content.partnerOneLocal?.trim() ?? "";
  const secondLocal = content.partnerTwoLocal?.trim() ?? "";
  return firstLocal && secondLocal ? { firstLocal, secondLocal } : { firstLocal: "", secondLocal: "" };
}

function toFamilies(content: InvitationContent): InteractiveConfig["families"] {
  return [
    { name: content.partnerOne, parents: content.partnerOneFamily?.trim() ?? "" },
    { name: content.partnerTwo, parents: content.partnerTwoFamily?.trim() ?? "" },
  ].filter((family) => family.parents);
}

function toPhotos(content: InvitationContent): string[] {
  const gallery = content.showGallery ? content.gallery : [];
  const all = [content.couplePhoto, ...gallery, ...content.events.map((event) => event.photo)];
  return [...new Set(all.filter((src): src is string => Boolean(src)))];
}

/** Same notice period as the standard designs, written the way the reply form reads it: "23 January". */
function replyDeadline(weddingDate: string): string {
  if (!isRealDate(weddingDate)) return "";
  const date = new Date(`${weddingDate}T12:00:00Z`);
  const deadline = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - REPLY_NOTICE_DAYS, 12));
  return deadline.toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "UTC" });
}

function hiddenSections(content: InvitationContent): string[] {
  return [!content.showCountdown && "countdown", !content.showMap && "map", !content.showRsvp && "reply"].filter((name): name is string => Boolean(name));
}

/** Null when nothing has a date yet, because these designs are built around the day. */
export function interactiveConfig(content: InvitationContent, page: InteractivePage): InteractiveConfig | null {
  const events = toEvents(content);
  if (events.length === 0) return null;
  const canReply = !page.preview && Boolean(page.slug);
  return {
    couple: {
      first: content.partnerOne,
      second: content.partnerTwo,
      ...localNames(content),
      hashtag: content.hashtag ?? "",
    },
    families: toFamilies(content),
    greeting: content.invitationMessage ?? "",
    story: content.story ?? "",
    closing: content.personalMessage ?? "",
    photos: toPhotos(content),
    events,
    rsvp: { deadline: replyDeadline(content.weddingDate), endpoint: canReply ? `/api/public/invite/${page.slug}/rsvp` : "" },
    hide: hiddenSections(content),
    host: { name: "Invitelyy", homeUrl: page.homeUrl ?? "", shareUrl: page.shareUrl ?? "", preview: page.preview },
  };
}

/** Packs the details for the address; invite-core.js decodeDraft reads them back. */
export function toDraft(config: InteractiveConfig): string {
  const bytes = new TextEncoder().encode(JSON.stringify(config));
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

interface PageOptions {
  /** From toDraft; without it the design shows its own sample couple */
  draft?: string;
  /** Hash of the page around the frame, for a link made out to one guest */
  from?: string;
  /** Go straight past the opening */
  skip?: boolean;
}

export function interactivePage(design: InteractiveId, { draft, from = "", skip }: PageOptions): string {
  const given = new URLSearchParams(from.replace(/^#/, ""));
  const guestLink = ["guest", "events"].flatMap((key) => (given.get(key) ? [[key, given.get(key) ?? ""]] : []));
  const params = new URLSearchParams([...guestLink, ...(skip ? [["skip", "1"]] : []), draft ? ["draft", draft] : ["preview", "1"]]);
  return `/interactive/templates/${design}/index.html#${params}`;
}
