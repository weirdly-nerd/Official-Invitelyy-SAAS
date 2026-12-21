import { CalendarDays, Clock, MapPin, Navigation } from "lucide-react";
import type { InvitationContent, InvitationEvent, ResolvedTheme } from "@/lib/invite/types";
import {
  coupleNames,
  directionsUrl,
  formatLongDate,
  formatShortDate,
  formatTimeRange,
  mapEmbedUrl,
  mapSearchUrl,
  primaryEvent,
} from "@/lib/invite/resolve";
import { BorderFrame, Ornament, PhotoFrame, SectionHeading } from "./parts";

export interface SectionProps {
  content: InvitationContent;
  theme: ResolvedTheme;
  /** Previews avoid third-party embeds and network writes */
  preview?: boolean;
}

const bodyText = { fontFamily: "var(--f-body)", color: "var(--c-muted)" } as const;
const upperOf = (t: ResolvedTheme) => t.layout.headingCase === "upper";

export function CoupleSection({ content, theme }: SectionProps) {
  const left = theme.layout.align === "left";
  const hasFamilies = content.partnerOneFamily || content.partnerTwoFamily;
  if (!hasFamilies && !content.story) return null;
  return (
    <div className={left ? "" : "text-center"}>
      <SectionHeading eyebrow="The couple" title={coupleNames(content.partnerOne, content.partnerTwo)} ornament={theme.ornament} align={theme.layout.align} upper={upperOf(theme)} />
      {hasFamilies && (
        <div className={`mt-10 grid gap-8 sm:grid-cols-2 ${left ? "" : "sm:divide-x"}`} style={{ borderColor: "color-mix(in srgb, var(--c-accent) 30%, transparent)" }}>
          {[
            [content.partnerOne, content.partnerOneFamily],
            [content.partnerTwo, content.partnerTwoFamily],
          ].map(([name, family], i) => (
            <div key={i} className="px-4">
              <p style={{ fontFamily: "var(--f-script)", fontSize: "clamp(38px,7vw,52px)", color: "var(--c-accent)", lineHeight: 1.1 }}>{name}</p>
              {family && (
                <p className="mt-2 text-[15px] italic leading-relaxed" style={bodyText}>
                  {family}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
      {content.story && (
        <div className="mt-12">
          <p className="text-[11px] uppercase tracking-[0.28em]" style={{ color: "var(--c-accent)", fontFamily: "var(--f-body)" }}>
            Our story
          </p>
          <p className={`mt-4 max-w-[60ch] text-[clamp(16px,2.2vw,19px)] leading-[1.85] ${left ? "" : "mx-auto"}`} style={{ ...bodyText, color: "var(--c-ink)" }}>
            {content.story}
          </p>
        </div>
      )}
    </div>
  );
}

function EventMeta({ event }: { event: InvitationEvent }) {
  return (
    <div className="grid gap-1.5 text-[14px]" style={bodyText}>
      {event.date && (
        <p className="flex items-center gap-2">
          <CalendarDays size={14} aria-hidden="true" style={{ color: "var(--c-accent)" }} />
          {formatLongDate(event.date)}
        </p>
      )}
      {event.startTime && (
        <p className="flex items-center gap-2">
          <Clock size={14} aria-hidden="true" style={{ color: "var(--c-accent)" }} />
          {formatTimeRange(event)}
        </p>
      )}
      {(event.venueName || event.venueAddress) && (
        <p className="flex items-start gap-2">
          <MapPin size={14} aria-hidden="true" className="mt-[3px] shrink-0" style={{ color: "var(--c-accent)" }} />
          <span>
            <span style={{ color: "var(--c-ink)" }}>{event.venueName}</span>
            {event.venueAddress && <span className="block">{event.venueAddress}</span>}
          </span>
        </p>
      )}
    </div>
  );
}

function MapLink({ event }: { event: InvitationEvent }) {
  if (!event.venueName && !event.venueAddress) return null;
  return (
    <a
      href={mapSearchUrl(event)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.18em] underline-offset-4 hover:underline"
      style={{ color: "var(--c-accent)", fontFamily: "var(--f-body)" }}
    >
      <Navigation size={13} aria-hidden="true" /> View on map
    </a>
  );
}

function EventTitle({ name, upper }: { name: string; upper: boolean }) {
  return (
    <h3
      style={{
        fontFamily: "var(--f-heading)",
        color: "var(--c-ink)",
        fontSize: upper ? "clamp(19px,3vw,24px)" : "clamp(24px,4vw,32px)",
        letterSpacing: upper ? "0.1em" : "-0.005em",
        textTransform: upper ? "uppercase" : "none",
        lineHeight: 1.15,
      }}
    >
      {name}
    </h3>
  );
}

export function ScheduleSection({ content, theme }: SectionProps) {
  const events = content.events.filter((e) => e.name.trim());
  if (!events.length) return null;
  const upper = upperOf(theme);
  const variant = theme.layout.schedule;

  let body;
  if (variant === "cards") {
    body = (
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {events.map((event) => (
          <BorderFrame key={event.id} border={theme.border === "none" ? "hairline" : theme.border} className="h-full">
            <article className="flex h-full flex-col gap-4 p-7 text-left" style={{ background: "var(--c-surface)" }}>
              <EventTitle name={event.name} upper={upper} />
              <EventMeta event={event} />
              {event.description && (
                <p className="text-[14.5px] leading-relaxed" style={bodyText}>
                  {event.description}
                </p>
              )}
              <div className="mt-auto pt-1">
                <MapLink event={event} />
              </div>
            </article>
          </BorderFrame>
        ))}
      </div>
    );
  } else if (variant === "list") {
    body = (
      <ol className="mt-12 text-left" style={{ borderTop: "1px solid color-mix(in srgb, var(--c-ink) 16%, transparent)" }}>
        {events.map((event, i) => (
          <li
            key={event.id}
            className="grid gap-4 py-8 md:grid-cols-[80px_1fr_1.2fr]"
            style={{ borderBottom: "1px solid color-mix(in srgb, var(--c-ink) 16%, transparent)" }}
          >
            <span className="tabular-nums" style={{ fontFamily: "var(--f-heading)", fontSize: 28, color: "var(--c-accent)", lineHeight: 1 }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="grid gap-3">
              <EventTitle name={event.name} upper={upper} />
              {event.description && (
                <p className="text-[14.5px] leading-relaxed" style={bodyText}>
                  {event.description}
                </p>
              )}
            </div>
            <div className="grid content-start gap-3">
              <EventMeta event={event} />
              <MapLink event={event} />
            </div>
          </li>
        ))}
      </ol>
    );
  } else {
    body = (
      <ol className="relative mx-auto mt-14 max-w-[640px] text-left">
        <span aria-hidden="true" className="absolute bottom-2 left-[11px] top-2 w-px" style={{ background: "color-mix(in srgb, var(--c-accent) 45%, transparent)" }} />
        {events.map((event) => (
          <li key={event.id} className="relative pb-12 pl-12 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute left-0 top-1 grid h-[23px] w-[23px] place-items-center rounded-full"
              style={{ background: "var(--c-bg)", border: "1px solid var(--c-accent)" }}
            >
              <span className="h-[7px] w-[7px] rounded-full" style={{ background: "var(--c-accent)" }} />
            </span>
            <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--c-accent)", fontFamily: "var(--f-body)" }}>
              {formatShortDate(event.date)}
            </p>
            <div className="mt-2">
              <EventTitle name={event.name} upper={upper} />
            </div>
            <div className="mt-3">
              <EventMeta event={{ ...event, date: "" }} />
            </div>
            {event.description && (
              <p className="mt-3 text-[14.5px] leading-relaxed" style={bodyText}>
                {event.description}
              </p>
            )}
            <div className="mt-3">
              <MapLink event={event} />
            </div>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div>
      <SectionHeading eyebrow="The celebrations" title="Schedule of events" ornament={theme.ornament} align={theme.layout.align} upper={upper} />
      {body}
    </div>
  );
}

export function VenueSection({ content, theme, preview }: SectionProps) {
  const venue = primaryEvent(content.events);
  if (!venue || (!venue.venueName && !venue.venueAddress)) return null;
  return (
    <div>
      <SectionHeading eyebrow="Getting there" title={venue.venueName || "The venue"} ornament={theme.ornament} align={theme.layout.align} upper={upperOf(theme)} />
      <div className="mt-10 grid items-stretch gap-6 md:grid-cols-[1fr_1.3fr]">
        <div className={`flex flex-col justify-center gap-5 ${theme.layout.align === "center" ? "text-center md:text-left" : ""}`}>
          <p className="text-[16px] leading-relaxed" style={{ ...bodyText, color: "var(--c-ink)" }}>
            {venue.venueAddress}
          </p>
          <p className="text-[14px]" style={bodyText}>
            {venue.name} · {formatLongDate(venue.date)}
          </p>
          <div className={`flex flex-wrap gap-3 ${theme.layout.align === "center" ? "justify-center md:justify-start" : ""}`}>
            <a
              href={directionsUrl(venue)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-[13.5px] font-semibold transition hover:opacity-90"
              style={{ background: "var(--c-ink)", color: "var(--c-bg)", fontFamily: "var(--f-body)" }}
            >
              <Navigation size={15} aria-hidden="true" /> Get directions
            </a>
            <a
              href={mapSearchUrl(venue)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-[13.5px] font-semibold transition hover:opacity-80"
              style={{ border: "1px solid color-mix(in srgb, var(--c-ink) 30%, transparent)", color: "var(--c-ink)", fontFamily: "var(--f-body)" }}
            >
              <MapPin size={15} aria-hidden="true" /> Open in Google Maps
            </a>
          </div>
        </div>
        <div className="relative min-h-[280px] overflow-hidden rounded-[4px]" style={{ background: "var(--c-surface)", border: "1px solid color-mix(in srgb, var(--c-ink) 12%, transparent)" }}>
          {venue.photo && !content.showMap ? (
            <PhotoFrame src={venue.photo} alt={venue.venueName} shape="rect" className="absolute inset-0" sizes="(max-width:768px) 100vw, 560px" />
          ) : content.showMap && !preview ? (
            <iframe
              title={`Map of ${venue.venueName}`}
              src={mapEmbedUrl(venue)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0"
              style={{ filter: "saturate(.55) sepia(.12)" }}
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center p-6 text-center" style={bodyText}>
              <div>
                <MapPin size={28} aria-hidden="true" className="mx-auto" style={{ color: "var(--c-accent)" }} />
                <p className="mt-3 text-[13px]">{preview ? "The live map appears on your published invitation." : "Map hidden by the couple."}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function MessageSection({ content, theme }: SectionProps) {
  if (!content.personalMessage) return null;
  const left = theme.layout.align === "left";
  return (
    <div className={left ? "" : "text-center"}>
      <Ornament kind={theme.ornament === "none" ? "line" : theme.ornament} variant="crest" className={left ? "" : "mx-auto"} style={{ width: 64 }} />
      <blockquote
        className={`mt-8 max-w-[30ch] ${left ? "" : "mx-auto"}`}
        style={{ fontFamily: "var(--f-heading)", fontSize: "clamp(26px,4.6vw,40px)", lineHeight: 1.3, color: "var(--c-ink)", fontStyle: "italic" }}
      >
        {content.personalMessage}
      </blockquote>
      <p className="mt-6" style={{ fontFamily: "var(--f-script)", fontSize: 36, color: "var(--c-accent)" }}>
        {content.partnerOne} &amp; {content.partnerTwo}
      </p>
    </div>
  );
}

export function ClosingSection({ content, theme }: SectionProps) {
  return (
    <div className="text-center">
      <Ornament kind={theme.ornament === "none" ? "line" : theme.ornament} variant="crest" className="mx-auto" style={{ width: 72 }} />
      <p className="mt-8 text-[13px] uppercase tracking-[0.3em]" style={{ ...bodyText, color: "var(--c-accent)" }}>
        With love,
      </p>
      <p className="mt-3" style={{ fontFamily: "var(--f-script)", fontSize: "clamp(48px,9vw,76px)", color: "var(--c-ink)", lineHeight: 1.05 }}>
        {content.partnerOne || "Partner One"} &amp; {content.partnerTwo || "Partner Two"}
      </p>
      {content.weddingDate && (
        <p className="mt-5 text-[14px] tracking-[0.2em]" style={bodyText}>
          {formatLongDate(content.weddingDate)}
        </p>
      )}
      {content.hashtag && (
        <p className="mt-2 text-[12px] uppercase tracking-[0.26em]" style={bodyText}>
          {content.hashtag}
        </p>
      )}
      {theme.ornament !== "none" && <Ornament kind={theme.ornament} className="mx-auto mt-10" style={{ width: 220 }} />}
    </div>
  );
}
